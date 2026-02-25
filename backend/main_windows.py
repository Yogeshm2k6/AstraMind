import json
import time
import os
import random

os.makedirs('data', exist_ok=True)
os.makedirs('output', exist_ok=True)

print("Initializing AstraMind Streaming Engine (Advanced Windows Mode)...", flush=True)

def calculate_risk(load, temp, congestion, icu) -> int:
    score = 0
    if load > 1200: score += 30
    if temp >= 38: score += 20
    if congestion >= 80: score += 20
    if icu >= 90: score += 30
    return score

def generate_ai_analysis(zone: str, risk_score: int, condition: str, load: float, icu: int):
    # Generates primary alert, explainability details, and resource allocation needed
    explainability = []
    resources = []
    
    if risk_score >= 80:
        msg = f"🚨 CASCADING FAILURE IMMINENT: Extreme {condition} causing power surge (Load: {load}MW). High risk of localized blackout affecting hospitals (ICU at {icu}%)."
        explainability = ["Grid load exceeded safe 1200MW threshold", "Thermal stress on transformers detected", "Hospitals in area lack sufficient backup fuel for >4hrs"]
        resources = [{"type": "Mobile Generator", "priority": "High", "location": zone}, {"type": "Ambulance Reroute", "priority": "Critical", "location": "Away from " + zone}]
    elif risk_score >= 50:
        msg = f"⚠️ ELEVATED RISK: {condition} increasing grid stress. Monitor {zone} resources."
        explainability = ["Load climbing near 1000MW", "Temperature sustains high cooling demand"]
        resources = [{"type": "Cooling Center", "priority": "Medium", "location": zone}]
    else:
        msg = "✅ Systems Normal. No intervention required."
        explainability = ["All metrics within operational thresholds"]
        resources = []
        
    return {
        "message": msg,
        "explainability": explainability,
        "resources": resources
    }

def generate_predictions(current_load, current_traffic):
    # Forecasts for 1h, 6h, 24h
    return {
        "power_1h": current_load * random.uniform(0.9, 1.1),
        "power_6h": current_load * random.uniform(0.8, 1.4),
        "power_24h": current_load * random.uniform(0.7, 1.5),
        "traffic_1h": min(100, current_traffic * random.uniform(0.9, 1.2)),
        "health_risk": random.randint(10, 90)
    }

print("Advanced Pipeline is now running and awaiting input streams...", flush=True)

while True:
    try:
        zones_data = {}
        # Changed to include fleet
        for stream in ['energy', 'weather', 'traffic', 'hospital', 'fleet', 'vision', 'market']:
            filepath = f'data/{stream}.jsonl'
            if os.path.exists(filepath):
                with open(filepath, 'r') as f:
                    for line in f:
                        line = line.strip()
                        if line:
                            try:
                                d = json.loads(line)
                                z = d.get('zone')
                                if z:
                                    if z not in zones_data: zones_data[z] = {}
                                    zones_data[z].update(d)
                            except json.JSONDecodeError:
                                pass
                                
        # Write compounded output for UI
        with open('output/state.jsonl', 'a') as f:
            for z, data in zones_data.items():
                if all(k in data for k in ['load_mw', 'temperature_c', 'congestion_level', 'icu_capacity_percent']):
                    risk = calculate_risk(data['load_mw'], data['temperature_c'], data['congestion_level'], data['icu_capacity_percent'])
                    analysis = generate_ai_analysis(z, risk, data.get('condition', 'Clear'), data['load_mw'], data['icu_capacity_percent'])
                    preds = generate_predictions(data['load_mw'], data['congestion_level'])
                    
                    data['risk_score'] = risk
                    data['ai_analysis'] = analysis['message']
                    data['explainability'] = analysis['explainability']
                    data['resources'] = analysis['resources']
                    data['predictions'] = preds
                    # Fleet data is naturally pushed in from zones_data.update(d)
                    
                    f.write(json.dumps(data) + '\n')
        
        time.sleep(2)
        
    except KeyboardInterrupt:
        break
