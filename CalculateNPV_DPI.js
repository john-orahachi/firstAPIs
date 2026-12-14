// Operative functions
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

// Appwrite Function entry point (CommonJS)
module.exports = async ({ req, res, log, error }) => {
  // CORS headers (allows your React/Expo frontend to connect)
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  // Handle browser/client preflight OPTIONS request
  if (req.method === "OPTIONS") {
    return res.send("", 204, headers);
  }

  // Handle POST /api/calculate
  if (req.path === "/api/calculate" && req.method === "POST") {
    try {
      const { discountingFactor, arrOfCashflow } = req.bodyJson || {};

      if (
        !Number.isFinite(discountingFactor) ||
        !Array.isArray(arrOfCashflow) ||
        arrOfCashflow.length === 0
      ) {
        return res.json({ error: "invalid data submitted" }, 400, headers);
      }

      const initialOutlay = arrOfCashflow[0];
      const NPV = calculateNpv(discountingFactor, arrOfCashflow);
      const DPI = calculateDPI(initialOutlay, NPV);
      const advice =
        NPV > 0 && DPI > 1
          ? "Take the project it is profitable"
          : "Danger! Keep off";

      return res.json({ NPV: NPV, DPI: DPI, advice: advice }, 200, headers);
    } catch (err) {
      error("Calculation error: " + err.message);
      return res.json({ error: "invalid data submitted" }, 400, headers);
    }
  }

  return res.json({ error: "Route not found" }, 404, headers);
};
