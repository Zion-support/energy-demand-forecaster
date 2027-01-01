# Energy Demand Forecaster

Static five-language planning guide for reviewing aligned meter readings before specifying an energy-demand forecast. The worked example is fictional. This repository does not read meters, run forecasts, issue alerts, record live telemetry, or authorize purchasing.

Part of the Zion Tech Group App Network.

## Generate and verify

```sh
node scripts/build.mjs
node scripts/build.mjs --check
node --test tests/localized.cjs
```

The generated routes are proposals until they are independently verified on the public site. No external service is contacted by the example or tests.
