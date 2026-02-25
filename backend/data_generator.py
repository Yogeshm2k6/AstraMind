import time
import json
import random
import os

os.makedirs('data', exist_ok=True)
os.makedirs('output', exist_ok=True)

zones = ["Mumbai", "Delhi", "Bangalore", "Chennai"]

print("Starting intelligent data generator...")

# Clean existing generated files
for f in ['energy', 'weather', 'traffic', 'hospital']:
    open(f'data/{f}.jsonl', 'w').close()

heatwave_active = False

while True:
    # Every so often, flip a heatwave crisis
    if random.random() < 0.1:
        heatwave_active = not heatwave_active
        print(f"[{time.strftime('%H:%M:%S')}] Crisis state changed: Heatwave {'ON' if heatwave_active else 'OFF'}")

    for zone in zones:
        is_crisis_zone = heatwave_active and zone == "Mumbai"
        
        temp = random.randint(39, 45) if is_crisis_zone else random.randint(25, 33)
        weather = {"zone": zone, "temperature_c": temp, "condition": "Extreme Heat" if temp >= 38 else "Clear"}
        
        load = random.randint(1100, 1600) if is_crisis_zone else random.randint(400, 850)
        energy = {"zone": zone, "load_mw": load, "status": "Critical" if load > 1200 else "Normal"}
        
        traffic_lvl = random.randint(85, 100) if is_crisis_zone else random.randint(20, 60)
        traffic = {"zone": zone, "congestion_level": traffic_lvl}
        
        icu = random.randint(90, 100) if is_crisis_zone else random.randint(40, 75)
        hospital = {"zone": zone, "icu_capacity_percent": icu}
        
        # FLEET TRACKING - Generate moving asset coordinates relative to cities
        # Base Lat/Lon for [Mumbai, Delhi, Bangalore, Chennai]
        bases = {"Mumbai": (19.0760, 72.8777), "Delhi": (28.7041, 77.1025), "Bangalore": (12.9716, 77.5946), "Chennai": (13.0827, 80.2707)}
        lat, lon = bases[zone]
        
        fleet = []
        for _ in range(3 if is_crisis_zone else 1): 
           fleet.append({
               "id": f"{zone[:3]}-{'AMB' if random.random()>0.5 else 'ENG'}-{random.randint(100,999)}",
               "type": "Ambulance" if random.random()>0.5 else "Grid Repair",
               "lat": lat + random.uniform(-0.05, 0.05),
               "lon": lon + random.uniform(-0.05, 0.05),
               "status": "Deployed" if is_crisis_zone else "Patrol"
           })
        
        with open('data/weather.jsonl', 'a') as f: f.write(json.dumps(weather) + '\n')
        with open('data/energy.jsonl', 'a') as f: f.write(json.dumps(energy) + '\n')
        with open('data/traffic.jsonl', 'a') as f: f.write(json.dumps(traffic) + '\n')
        with open('data/hospital.jsonl', 'a') as f: f.write(json.dumps(hospital) + '\n')
        with open('data/fleet.jsonl', 'a') as f: f.write(json.dumps({"zone": zone, "assets": fleet}) + '\n')
        
        # ULTIMATE PHASE: Computer Vision Logging
        cv_events = ["Standard Flow", "No Anomalies Detected"]
        if is_crisis_zone:
            if temp >= 42: cv_events = ["Transformer Thermal Overload Detected", "Road Surface Deformation"]
            elif congestion >= 85: cv_events = ["Mass Evacuation Gridlock", "Emergency Asset Blocked"]
            elif load > 1250: cv_events = ["Substation Arcing Visible", "Cooling Array Failure"]
        with open('data/vision.jsonl', 'a') as f: f.write(json.dumps({"zone": zone, "cv_detects": cv_events}) + '\n')
        
        # ULTIMATE PHASE: Energy Market Grid Pricing (simulate dynamic cost per MW)
        mkt_price = random.uniform(45.0, 60.0) if not is_crisis_zone else random.uniform(150.0, 400.0)
        with open('data/market.jsonl', 'a') as f: f.write(json.dumps({"zone": zone, "market_price_mw": mkt_price}) + '\n')
        
    time.sleep(2)
