import pathway as pw
import os

# Initialize environment
os.makedirs('data', exist_ok=True)
os.makedirs('output', exist_ok=True)

for f in ['state', 'alerts']:
    open(f'output/{f}.jsonl', 'w').close()

print("Initializing AstraMind Pathway Streaming Engine...", flush=True)

class EnergySchema(pw.Schema):
    zone: str
    load_mw: float
    status: str

class WeatherSchema(pw.Schema):
    zone: str
    temperature_c: float
    condition: str

class TrafficSchema(pw.Schema):
    zone: str
    congestion_level: int

class HospitalSchema(pw.Schema):
    zone: str
    icu_capacity_percent: int

# Read continuous streams
# mode="streaming" tells Pathway to keep watching the files for appends
energy_table = pw.io.jsonlines.read("./data/energy.jsonl", schema=EnergySchema, mode="streaming")
weather_table = pw.io.jsonlines.read("./data/weather.jsonl", schema=WeatherSchema, mode="streaming")
traffic_table = pw.io.jsonlines.read("./data/traffic.jsonl", schema=TrafficSchema, mode="streaming")
hospital_table = pw.io.jsonlines.read("./data/hospital.jsonl", schema=HospitalSchema, mode="streaming")

# JOIN streams to create unified Situation Awareness Memory
# 1. Join Energy & Weather
combined = energy_table.join(weather_table, energy_table.zone == weather_table.zone).select(
    zone=energy_table.zone,
    load_mw=energy_table.load_mw,
    temperature_c=weather_table.temperature_c,
    weather_condition=weather_table.condition
)

# 2. Add Traffic
combined = combined.join(traffic_table, combined.zone == traffic_table.zone).select(
    zone=combined.zone,
    load_mw=combined.load_mw,
    temperature_c=combined.temperature_c,
    weather_condition=combined.weather_condition,
    congestion_level=traffic_table.congestion_level
)

# 3. Add Hospital Data
combined = combined.join(hospital_table, combined.zone == hospital_table.zone).select(
    zone=combined.zone,
    load_mw=combined.load_mw,
    temperature_c=combined.temperature_c,
    weather_condition=combined.weather_condition,
    congestion_level=combined.congestion_level,
    icu_capacity_percent=hospital_table.icu_capacity_percent
)

# AI Risk Assessment & Cascading Failure Predictor
def calculate_risk(load, temp, congestion, icu) -> int:
    score = 0
    if load > 1200: score += 30
    if temp >= 38: score += 20
    if congestion >= 80: score += 20
    if icu >= 90: score += 30
    return score

analyzed = combined.select(
    zone=pw.this.zone,
    load_mw=pw.this.load_mw,
    temperature_c=pw.this.temperature_c,
    weather_condition=pw.this.weather_condition,
    congestion_level=pw.this.congestion_level,
    icu_capacity_percent=pw.this.icu_capacity_percent,
    risk_score=pw.apply(calculate_risk, pw.this.load_mw, pw.this.temperature_c, pw.this.congestion_level, pw.this.icu_capacity_percent)
)

# Autonomous Agent Engine outputs natural language reasoning based on compound states
def generate_ai_analysis(zone: str, risk_score: int, condition: str, load: float, icu: int) -> str:
    if risk_score >= 80:
        return f"🚨 CASCADING FAILURE IMMINENT: Extreme {condition} causing power surge (Load: {load}MW). High risk of localized blackout affecting hospitals (ICU at {icu}%). ACTION REQUIRED: Initiate Level 3 controlled load shedding and deploy mobile medical units to {zone} immediately."
    elif risk_score >= 50:
        return f"⚠️ ELEVATED RISK: {condition} increasing grid stress. Monitor {zone} resources."
    return "✅ Systems Normal. No intervention required."

alerts = analyzed.select(
    zone=pw.this.zone,
    risk_score=pw.this.risk_score,
    ai_analysis=pw.apply(generate_ai_analysis, pw.this.zone, pw.this.risk_score, pw.this.weather_condition, pw.this.load_mw, pw.this.icu_capacity_percent)
)

# Formulate single dashboard output format
dashboard_state = analyzed.join(alerts, analyzed.zone == alerts.zone).select(
    zone=analyzed.zone,
    load_mw=analyzed.load_mw,
    temperature_c=analyzed.temperature_c,
    weather_condition=analyzed.weather_condition,
    congestion_level=analyzed.congestion_level,
    icu_capacity=analyzed.icu_capacity_percent,
    risk_score=analyzed.risk_score,
    ai_analysis=alerts.ai_analysis
)

# Output stream
# Pathway updates these files automatically as new lines appear in inputs
pw.io.jsonlines.write(dashboard_state, "./output/state.jsonl")

if __name__ == "__main__":
    print("Pathway computing pipeline is now running and awaiting input streams...", flush=True)
    pw.run()
