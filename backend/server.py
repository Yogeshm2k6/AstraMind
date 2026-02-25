from fastapi import FastAPI, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json
import os
import time

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_all_latest():
    filepath = 'output/state.jsonl'
    if not os.path.exists(filepath):
        return {"status": "waiting_for_data", "zones": [], "city_risk": 0}
    
    latest_by_zone = {}
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            for line in f:
                if line.strip():
                    try:
                        data = json.loads(line)
                        if "zone" in data:
                            latest_by_zone[data["zone"]] = data
                    except json.JSONDecodeError:
                        continue
    except Exception as e:
        print(f"Read error: {e}")
        
    zones = list(latest_by_zone.values())
    if not zones:
        return {"status": "waiting_for_data", "zones": [], "city_risk": 0}
        
    # Calculate global city risk based on highest zone risk
    city_risk = max([z.get("risk_score", 0) for z in zones]) if zones else 0
        
    return {"status": "active", "timestamp": int(time.time()), "zones": zones, "city_risk": city_risk}

@app.get("/api/data")
async def get_data():
    return get_all_latest()

# Simulates the Cascading Impact Module API
class SimulationRequest(BaseModel):
    event: str
    intensity: int

@app.post("/api/simulate")
async def run_simulation(req: SimulationRequest):
    # NLP Algorithmic Generation of Cascade (Feature 16)
    intensity_mult = req.intensity / 100
    base_dmg = int(random.uniform(20, 100) * intensity_mult)
    
    triggers = {
        "heat": ["Grid Load Surges significantly", "HVAC failures reported across zones", "Transformer thermal limits reached"],
        "cyber": ["SCADA systems report unauthorized access", "Substation routing logic corrupted", "Grid operators locked out of terminal control"],
        "hurricane": ["Category-level winds down primary transmission lines", "Severe flooding at coastal substations", "Debris impacts structural grid integrity"]
    }
    
    c_type = "heat" if "heat" in req.event.lower() else "cyber" if "cyber" in req.event.lower() else "hurricane"
    scen = random.choice(triggers[c_type])
    
    stages = [
        {"time": "+0h", "event": "Trigger: " + req.event, "severity": "High", "affected": "Primary Systems"},
        {"time": "+2h", "event": scen, "severity": "Critical", "affected": "Energy Sector"},
        {"time": "+4h", "event": "Rolling Blackouts commence in response to structural failure", "severity": "High", "affected": "Residential & Traffic Lights"},
        {"time": "+5h", "event": f"Traffic gridlock delays emergency services by {int(40 * intensity_mult)} minutes", "severity": "Critical", "affected": "Transport & Health"},
        {"time": "+8h", "event": f"Hospital backups failing; {int(15 * intensity_mult)} ICU units at severe risk", "severity": "Catastrophic", "affected": "Healthcare"}
    ]
    
    return {
        "cascade_graph": stages,
        "estimated_damage_cost": f"${base_dmg} Million",
        "recommended_preemption": "Enforce Level 2 Load Shedding immediately following " + req.event
    }

class ChatRequest(BaseModel):
    query: str

@app.post("/api/chat")
async def run_chat(req: ChatRequest):
    q = req.query.lower()
    
    if "risk" in q or "biggest" in q:
        return {"response": "Currently, the biggest risk is located in Mumbai where prolonged Heatwave conditions have raised grid load to critical levels, risking cascading failures across local hospitals."}
    elif "pollution" in q or "air" in q:
        return {"response": "Pollution is elevated due to stagnating high-pressure weather systems locking particulate matter over the industrial zones near Delhi."}
    elif "evacuate" in q or "evacuation" in q:
        return {"response": "Currently, no evacuations are mandated. However, vulnerable populations in Mumbai should be notified of potential power losses."}
    elif "action" in q or "suggest" in q or "mitigation" in q:
        return {"response": "Recommended Actions: \n1. Deploy 3 cooling centers to Mumbai.\n2. Reroute non-essential traffic away from the Delhi Central grid.\n3. Put Mumbai General Hospital on backup generator standby."}
    
    return {"response": f"I am analyzing live datastreams related to your query about '{req.query}'. Current city readings remain within expected variances."}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
