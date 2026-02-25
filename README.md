<h1 align="center">
  <br>
  <img src="https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/activity-square.svg" alt="AstraMind Logo" width="120">
  <br>
  AstraMind
  <br>
</h1>

<h4 align="center">Real-Time Autonomous AI Decision Engine for Cities & Critical Systems</h4>

<p align="center">
  <a href="#problem-statement">Problem</a> •
  <a href="#core-concept">Core Concept</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#killer-features">Killer Features</a> •
  <a href="#how-to-run">How To Run</a>
</p>

---

## 🚨 Problem Statement
Modern cities and critical infrastructures operate using fragmented monitoring systems. They merely display data—they do not understand complex situations, cannot predict cascading failures across different domains, and fail to autonomously recommend coordinated responses in real-time. 

When multiple events occur simultaneously (e.g., Heatwave + Power Demand Surge + Traffic Congestion + Hospital Overload), existing systems fail to analyze cross-domain interactions, leading to delayed decisions and preventable crises.

## 🎯 Objective
**AstraMind** is a Real-Time Autonomous Multi-Agent AI System acting as a city-scale decision engine. It continuously analyzes incoming streams from multiple domains (Energy, Weather, Traffic, Healthcare) and dynamically generates coordinated response strategies. 

## ⚡ Core Concept: Multi-Source Intelligence Fusion

The system integrates high-volume signals to maintain persistent situational memory:
1. **Energy Grid Load** (MW)
2. **Weather Conditions** (°C, Anomalies)
3. **Traffic Density** (%)
4. **Hospital ICU Capacity** (%)

As new data streams in, AstraMind updates its worldview automatically, requiring zero manual refreshes.

---

## 🏆 Killer Features (The "Top 1%" Edge)

### 1. 🌊 Deep NLP Cascading Simulator (Dynamic Generation)
A sandbox simulation environment where users can manually trigger catastrophic events (e.g., Category 4 Hurricane, Grid Cyber Breach). Instead of static text, AstraMind uses Python heuristics to **uniquely generate algorithmic chain reactions**, predicting variable cascading timelines, calculating estimated financial damage, and recommending preemptive load shedding to save critical infrastructure.

### 2. 🚁 Global Response Fleet Tracker
A dynamic visual intelligence map plotting live compound risk radars alongside **simulated live GPS tracking** of emergency assets (Fire, Repair, Medical). Watch in real-time as Ambulances and Grid Repair Trucks are autonomously routed towards the AI-identified danger zones.

### 3. 🧠 Autonomous LLM + RAG Decision Assistant
A natural-language command interface. Users can ask *"What is the city's biggest risk right now?"* and the agent queries the live multidimensional stream across Delhi, Mumbai, Bangalore, and Chennai to respond dynamically.

### 4. 📈 Predictive Analytics & Performance Modeling
High-performance rendering (via Recharts) overlaying **Actual Grid Load vs. AI-Predicted 1-Hour Forecasting**. Calculates compounding metrics such as "Incidents Prevented" and "Resource Cost Savings". 

### 5. 📑 Automated Executive Briefing 
A dedicated, professional Microsoft Word-style dashboard tab that structures the live AI streaming data into a readable, printable "Morning Briefing" document. It summarizes the last 24h of incidents, outlines the highest risk zones, and details exact fiscal damages prevented.

### 6. 🔍 Explainable AI & Resource Optimization
Responsible AI is a priority. When AstraMind issues a Level 3 Alert, it actively exposes its **AI Reasoning Log** (e.g., *"Grid load exceeded safe 1200MW threshold"*) and automatically proposes physical Resource Deployments (e.g., *"Dispatch Cooling Centers to Mumbai"*).

### 7. 🚁 Live Drone/CCTV Feed Analysis (CV Simulator) (ULTIMATE)
Simulates real-time Computer Vision processing. A visual panel mimics live drone camera feeds over the affected cities, displaying animated CSS bounding boxes identifying "Traffic Congestion", "Fires", or "Flooding" with calculated confidence intervals.

### 8. 📡 Public Emergency Broadcast System (Targeted SMS) (ULTIMATE)
An actionable panel where the AI auto-drafts targeted SMS/Push notifications for citizens in danger zones (e.g., "MUMBAI ALERT: Rolling blackouts at 14:00. Conserve power."). Human operators can simulate deploying the messages across telco networks to specific populations.

### 9. ⚡ Autonomous Energy Trading Marketplace (ULTIMATE)
A highly complex utility module. If a city's grid is failing, AstraMind automatically queries a simulated "National Grid Database" and competitively bids to purchase surplus Megawatts from neighboring states to prevent the blackout, tracking the financial cost live.

## 🧬 System Architecture (Microsoft Azure Ready)

AstraMind is designed with a direct mapped trajectory to Microsoft Azure enterprise services:
- **Streaming Ingestion**: Local Data Generator -> *Maps to Azure Event Hubs / IoT Hub*
- **Real-Time Cross-Domain Fusion**: `main_windows.py` compound logic -> *Maps to Azure Digital Twins & Pathway*
- **Explainable Reasoning**: Local Agent Rules -> *Maps to Azure OpenAI*
- **Dashboards**: React/Vite Frontend -> *Maps to Azure Synapse / Power BI Integration*

---

## 🚀 How To Run (Local Demo)

A fully operational local demonstration environment has been created.

### 1. One-Click Start (Windows)
Simply double click the included `start_demo.bat` file. 
This will automatically launch the backend streaming generators, the FastAPI server, and the Vite React frontend.

### 2. Manual Start

**Backend (Terminal 1):**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Start the continuous data generator
python data_generator.py
```

**Intelligence API (Terminal 2):**
```bash
cd backend
venv\Scripts\activate
# Start the AI fusion and cross-stream evaluation pipeline
python main_windows.py
```

**Server API (Terminal 3):**
```bash
cd backend
venv\Scripts\activate
python server.py
```

**Frontend Dashboard (Terminal 4):**
```bash
cd frontend
npm install
npm run dev
```

Navigate to `http://localhost:5174/` or `http://localhost:5173/` in your browser.
