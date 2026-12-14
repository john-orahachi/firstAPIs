const express = require('express');
const app = express();

// operative functions

// calculate NPV
function calculateNpv(discountfactor, cashflows) {
  let arrofPV = [];
  let npv = 0;
  discountfactor = discountfactor / 100 + 1;

  for (let i = 0; i <= cashflows.length - 1; i++) {
    const discount = Number((1 / Math.pow(discountfactor, i)).toFixed(2));
    arrofPV.push(Number((cashflows[i] * discount).toFixed(2)));
  }
  npv += -arrofPV.shift();
  for (let pv of arrofPV) {
    npv += pv;
  }
  return Number(npv.toFixed(2));
}

function calculateDPI(initialOutlay, npv) {
  let pv = initialOutlay + npv;
  return Number((pv / initialOutlay).toFixed(2));
}
// middleware


const cors = require('cors');
app.use(cors({ origin: "http://localhost:8081" }));
app.use(express.json());

// routes

app.post('/api/calculate',( req, res) => {
    const {discountingFactor, arrOfCashflow} = req.body;
    const initialOutlay = arrOfCashflow[0];
    if(!Number.isFinite(discountingFactor) ){
        return res.status(400).json({error: 'invalid data submitted'});
    }
    else{
        const NPV = calculateNpv(discountingFactor, arrOfCashflow)
        const DPI = calculateDPI(initialOutlay, NPV);
        const advice = NPV > 0 &&  DPI > 1 ? "Take the project it is profitable" : "Danger! Keep off"
        res.json({NPV: NPV, DPI: DPI, advice: advice});
    }
});

const port = 3000;

app.listen(port, () =>{
    console.log(`Server is running on port ${port}`); 
});