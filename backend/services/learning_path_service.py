import requests
import json
from datetime import datetime


class LearningPathGenerator:
    def __init__(self):
        # Ollama local API
        self.url = "http://localhost:11434/api/generate"
        self.model = "mistral"
        self.cache = {}

    def generate_learning_path(self, user_skills, target_skill, time_commitment="5 hours/week", experience_level="beginner"):

        # Convert list → string
        if isinstance(user_skills, list):
            user_skills = ", ".join(user_skills)

        # ✅ Cache
        cache_key = f"{user_skills}_{target_skill}_{experience_level}_{time_commitment}"
        if cache_key in self.cache:
            return {
                "success": True,
                "data": self.cache[cache_key],
                "cached": True
            }

        # 🔥 Strong prompt (forces JSON)
        prompt = f"""
You are an expert career mentor.

Create a structured learning roadmap.

USER:
Skills: {user_skills}
Target: {target_skill}
Level: {experience_level}
Time: {time_commitment}

IMPORTANT:
Return ONLY valid JSON. No text outside JSON.

FORMAT:
{{
  "overview": "string",
  "estimated_time": "string",
  "milestones": [
    {{
      "title": "string",
      "description": "string",
      "resources": ["string"],
      "estimated_hours": number
    }}
  ],
  "projects": ["string"],
  "pitfalls": ["string"]
}}
"""

        try:
            response = requests.post(self.url, json={
                "model": self.model,
                "prompt": prompt,
                "stream": False
            })

            result = response.json()["response"].strip()

            # 🧠 Clean markdown if exists
            if "```" in result:
                result = result.split("```")[1].strip()

            data = json.loads(result)

            # Add metadata
            data["generated_at"] = datetime.now().isoformat()
            data["target_skill"] = target_skill

            # Save cache
            self.cache[cache_key] = data

            return {
                "success": True,
                "data": data
            }

        except Exception as e:
            print("❌ Ollama Error:", e)

            return {
                "success": False,
                "error": str(e),
                "fallback": self._generate_fallback_path(user_skills, target_skill)
            }

    def _generate_fallback_path(self, user_skills, target_skill):
        return {
            "overview": f"Learning path to master {target_skill}",
            "estimated_time": "3-6 months",
            "milestones": [
                {
                    "title": f"Introduction to {target_skill}",
                    "description": "Learn basics",
                    "resources": ["YouTube", "Docs"],
                    "estimated_hours": 20
                }
            ],
            "projects": [f"Build a {target_skill} project"],
            "pitfalls": ["Skipping basics"]
        }

    def recommend_next_skills(self, current_skills, target_role=None):

        prompt = f"""
Suggest next skills.

Current: {current_skills}
Target Role: {target_role if target_role else "General"}

Return JSON:
{{
  "recommendations": [
    {{
      "skill": "string",
      "why": "string",
      "estimated_time": "string"
    }}
  ]
}}
"""

        try:
            response = requests.post(self.url, json={
                "model": self.model,
                "prompt": prompt,
                "stream": False
            })

            result = response.json()["response"].strip()

            if "```" in result:
                result = result.split("```")[1].strip()

            return json.loads(result)

        except Exception as e:
            print("❌ Recommendation Error:", e)

            return {
                "recommendations": [
                    {"skill": "Advanced concepts", "why": "Improve depth", "estimated_time": "2 months"},
                    {"skill": "Projects", "why": "Practical exposure", "estimated_time": "1 month"}
                ]
            }