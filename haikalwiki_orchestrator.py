"""
HaikalWiki Dual-Ratio Studio Agent — Baseline Orchestrator & Gatekeeper (v1.0)
Platform: Cyber Home Server Workflow + Hermes Agent
"""
import json
import hashlib
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional, Tuple


class HaikalWikiGatekeeper:
    """Enforces SEO >= 85, Brand Lock, Dual-Ratio MP4 verification, and zero silent drift."""

    SEO_THRESHOLD = 85
    ALLOWED_STATUSES = {
        "received", "analyzing", "awaiting_user_selection", "approved_for_production",
        "script_ready", "voice_ready", "visual_ready", "rendering_9x16", "rendering_16x9",
        "rendered", "seo_review", "seo_failed", "vault_packaging", "vault_verification",
        "ready_for_distribution", "awaiting_publish_approval", "publishing", "published",
        "done", "failed", "blocked"
    }

    @staticmethod
    def compute_sha256(file_path: Path) -> str:
        h = hashlib.sha256()
        with file_path.open("rb") as f:
            for chunk in iter(lambda: f.read(65536), b""):
                h.update(chunk)
        return h.hexdigest()

    @classmethod
    def evaluate_seo(cls, scores: Dict[str, int]) -> Tuple[int, str]:
        weights = {
            "search_intent": 20,
            "title_keyword": 20,
            "description": 15,
            "tags": 10,
            "thumbnail": 15,
            "content_match": 10,
            "uniqueness": 5,
            "retention_hook": 5,
        }
        total = sum(min(max(scores.get(k, 0), 0), w) for k, w in weights.items())
        if total >= 95:
            status = "Excellent"
        elif total >= 90:
            status = "Strong"
        elif total >= 85:
            status = "Pass"
        elif total >= 75:
            status = "Needs Revision"
        else:
            status = "Failed"
        return total, status

    @classmethod
    def can_mark_done(cls, job: dict) -> Tuple[bool, List[str]]:
        errors = []
        seo_score = job.get("seo", {}).get("score")
        if seo_score is None or seo_score < cls.SEO_THRESHOLD:
            errors.append(f"SEO score ({seo_score}) belum mencapai minimum {cls.SEO_THRESHOLD}/100.")

        if not job.get("brand", {}).get("brand_lock", False):
            errors.append("Brand Lock harus aktif (True).")

        if not job.get("vault", {}).get("verified", False):
            errors.append("Vault belum terverifikasi.")

        target_ratios = job.get("production", {}).get("target_ratios", [])
        outputs = job.get("outputs", {})
        for ratio in target_ratios:
            key = ratio.replace(":", "x")
            out = outputs.get(key, {})
            if not out.get("file") or not out.get("verified", False):
                errors.append(f"Output MP4 untuk rasio {ratio} belum tersedia atau belum terverifikasi.")

        if job.get("errors"):
            errors.append("Masih terdapat unresolved error pada job.")

        return len(errors) == 0, errors


def create_job(job_id: str, topic: str, target_ratios: Optional[List[str]] = None) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    return {
        "schema_version": "1.0",
        "job_id": job_id,
        "channel": {
            "name": "haikal wiki",
            "handle": "@haikalwiki",
            "channel_id": "UCuXiTwBjT7qO7P_2fXRsreQ",
        },
        "brand": {
            "name": "Haikalcctvid / HCID",
            "brand_lock": True,
            "fiction_disclosure_required": False,
        },
        "input": {
            "topic": topic,
            "source_files": [],
            "main_points": [],
            "source_verified": False,
        },
        "production": {
            "target_ratios": target_ratios or ["9:16", "16:9"],
            "language": "id-ID",
            "tts_required": True,
            "music_required": True,
            "sfx_required": True,
        },
        "agents": {
            "hermes_chief": "pending",
            "raka": "pending",
            "nadia": "pending",
            "bima": "pending",
            "damar": "pending",
            "tari": "pending",
            "sari": "pending",
        },
        "outputs": {
            "9x16": {
                "file": None,
                "duration_seconds": None,
                "resolution": None,
                "codec": None,
                "checksum_sha256": None,
                "verified": False,
            },
            "16x9": {
                "file": None,
                "duration_seconds": None,
                "resolution": None,
                "codec": None,
                "checksum_sha256": None,
                "verified": False,
            },
        },
        "seo": {
            "score": None,
            "threshold": 85,
            "status": "pending",
            "titles": [],
            "hashtag_title": "",
            "description": "",
            "tags": [],
            "thumbnail": {},
        },
        "vault": {"verified": False, "manifest": None},
        "approval": {"production": False, "publication": False},
        "status": "received",
        "errors": [],
        "lesson_learned": [],
        "created_at": now,
        "updated_at": now,
    }


if __name__ == "__main__":
    job = create_job("HW-2026-000001", "Perbedaan kabel LAN dan kabel analog CCTV")
    score, seo_status = HaikalWikiGatekeeper.evaluate_seo({
        "search_intent": 19,
        "title_keyword": 18,
        "description": 14,
        "tags": 9,
        "thumbnail": 13,
        "content_match": 9,
        "uniqueness": 4,
        "retention_hook": 4,
    })
    job["seo"]["score"] = score
    job["seo"]["status"] = seo_status
    passed, blockers = HaikalWikiGatekeeper.can_mark_done(job)
    print(f"SEO Score: {score}/100 ({seo_status})")
    print(f"Gatekeeper Done Allowed: {passed}")
    for b in blockers:
        print(f" - BLOCK: {b}")
