import urllib.request
import json
import os

BASE = "http://127.0.0.1:5000"

def test_endpoint(name, url, method="GET", body=None, expected_status=200):
    try:
        is_post = method in ("POST", "PUT", "PATCH")
        data = json.dumps(body if body is not None else ({} if is_post else None)).encode("utf-8") if (body is not None or is_post) else None
        headers = {"Content-Type": "application/json"} if data else {}
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        res = urllib.request.urlopen(req)
        status = res.status
        content = json.loads(res.read().decode()) if "json" in res.headers.get("Content-Type", "") else res.read().decode()
        assert status == expected_status, f"Expected {expected_status}, got {status}"
        print(f"[PASS] {name} [{method} {url}] -> {status}")
        return True, content
    except Exception as e:
        print(f"[FAIL] {name} [{method} {url}] -> {e}")
        return False, str(e)

def run_all_tests():
    print("\n==========================================")
    print("      SMARAN FULL SYSTEM VERIFICATION")
    print("==========================================\n")

    results = []

    # 1. Health Endpoint
    r, _ = test_endpoint("Health Check", f"{BASE}/api/health")
    results.append(r)

    # 2. Player Creation & List
    r, pdata = test_endpoint("Create Player", f"{BASE}/users", method="POST", body={"name": "TestSmaranPlayer", "age": 75}, expected_status=201)
    results.append(r)
    user_id = pdata.get("user_id", 1) if r else 1

    r, _ = test_endpoint("List Players", f"{BASE}/users")
    results.append(r)

    r, _ = test_endpoint("Get Player Stats", f"{BASE}/users/{user_id}/stats")
    results.append(r)

    # 3. Game Sessions & Adaptive AI
    r, sdata = test_endpoint("Save Game Session - Sur-Smaran", f"{BASE}/game-sessions", method="POST", body={
        "user_id": user_id,
        "game_name": "Sur-Smaran",
        "score": 100,
        "accuracy": 100,
        "time_taken": 25,
        "mistakes": 0,
        "difficulty_level": 1
    }, expected_status=201)
    results.append(r)

    r, sdata = test_endpoint("Save Game Session - Regional Festivals", f"{BASE}/game-sessions", method="POST", body={
        "user_id": user_id,
        "game_name": "Regional Festivals",
        "score": 100,
        "accuracy": 100,
        "time_taken": 20,
        "mistakes": 0,
        "difficulty_level": 1
    }, expected_status=201)
    results.append(r)

    r, _ = test_endpoint("Get All Game Sessions", f"{BASE}/game-sessions")
    results.append(r)

    r, _ = test_endpoint("Adaptive AI Difficulty Recommendation", f"{BASE}/adaptive/recommend", method="POST", body={
        "accuracy": 95,
        "mistakes": 0,
        "time_taken": 20,
        "score": 100,
        "current_level": 1
    })
    results.append(r)

    # 4. Custom Guardian Routines
    r, rdata = test_endpoint("Create Custom Routine", f"{BASE}/api/guardians/custom-routines", method="POST", body={
        "title": "Evening Walk & Grandson Call",
        "time_slot": "05:00 PM",
        "category": "Social"
    }, expected_status=201)
    results.append(r)

    r, routines = test_endpoint("Get Custom Routines", f"{BASE}/api/guardians/custom-routines")
    results.append(r)

    if routines and isinstance(routines, list) and len(routines) > 0:
        routine_id = routines[0]["id"]
        r, _ = test_endpoint("Delete Custom Routine", f"{BASE}/api/guardians/custom-routines/{routine_id}", method="DELETE")
        results.append(r)

    # 5. Inactivity & Daily Activity Nudge System
    r, _ = test_endpoint("Get Inactivity Status", f"{BASE}/users/{user_id}/inactivity-status")
    results.append(r)

    r, _ = test_endpoint("Simulated 24h Inactivity Nudge", f"{BASE}/users/{user_id}/inactivity-status?simulate_inactive=true")
    results.append(r)

    # 6. Geofence & Safe Zone Perimeter Alert System
    r, _ = test_endpoint("Set Home Location Safe Zone", f"{BASE}/users/{user_id}/home-location", method="POST", body={
        "home_lat": 26.1445,
        "home_lng": 91.7362,
        "safe_radius_meters": 250
    })
    results.append(r)

    r, _ = test_endpoint("Get Geofence Status", f"{BASE}/users/{user_id}/geofence")
    results.append(r)

    r, _ = test_endpoint("Update Location - Inside Safe Zone", f"{BASE}/users/{user_id}/location", method="POST", body={
        "current_lat": 26.1450,
        "current_lng": 91.7365
    })
    results.append(r)

    r, _ = test_endpoint("Update Location - Out of Bounds Alert Tier 3", f"{BASE}/users/{user_id}/location?simulate_mins=48", method="POST", body={
        "current_lat": 26.1500,
        "current_lng": 91.7450
    })
    results.append(r)

    r, content = test_endpoint("Trigger WhatsApp Alert (wa.me Deep Link)", f"{BASE}/users/{user_id}/whatsapp-alert", method="POST", body={})
    # Verify the new response structure has wa_url and sms_url
    if r and isinstance(content, dict):
        assert "wa_url" in content, "Missing wa_url in response"
        assert content["wa_url"].startswith("https://wa.me/"), f"Invalid wa_url: {content.get('wa_url')}"
        assert "sms_url" in content, "Missing sms_url fallback in response"
        assert content["status"] == "link_generated", f"Wrong status: {content.get('status')}"
        print(f"       wa_url preview: {content['wa_url'][:80]}...")
    results.append(r)

    # Feature 2: SOS Panic Trigger
    r, sos_content = test_endpoint("SOS Panic Button Trigger", f"{BASE}/users/{user_id}/sos", method="POST", body={"lat": 26.1450, "lng": 91.7360})
    if r and isinstance(sos_content, dict):
        assert sos_content.get("status") == "sos_triggered", "SOS status incorrect"
        assert "wa_url" in sos_content, "Missing SOS wa_url"
    results.append(r)

    # Feature 4: Set Geofence with Multi-Contacts
    r, geo_save = test_endpoint("Save Geofence with Multiple Contacts", f"{BASE}/users/{user_id}/home-location", method="POST", body={
        "home_lat": 26.1445,
        "home_lng": 91.7362,
        "safe_radius_meters": 250,
        "guardian_phone": "+919876543210",
        "alert_contacts": ["+919876543211", "+919876543212"]
    })
    results.append(r)

    # Feature 5: Safe Places CRUD
    r, sp_add = test_endpoint("Add Safe Place (Hospital)", f"{BASE}/users/{user_id}/safe-places", method="POST", expected_status=201, body={
        "name": "Guwahati Medical College",
        "lat": 26.1550,
        "lng": 91.7700,
        "radius": 150
    })
    results.append(r)
    place_id = sp_add.get("place", {}).get("id") if (r and isinstance(sp_add, dict)) else None

    r, sp_list = test_endpoint("Get Safe Places List", f"{BASE}/users/{user_id}/safe-places")
    results.append(r)

    # Test patient at safe place -> should suppress out-of-bounds alert
    r, loc_sp = test_endpoint("Location in Safe Place (Suppresses Alert)", f"{BASE}/users/{user_id}/location", method="POST", body={
        "current_lat": 26.1550,
        "current_lng": 91.7700
    })
    if r and isinstance(loc_sp, dict):
        assert loc_sp.get("is_out_of_bounds") is False, "Patient in safe place should not be marked out-of-bounds"
        assert loc_sp.get("in_safe_place") == "Guwahati Medical College", "Safe place name not recorded"
        assert "location_trail" in loc_sp, "Missing location_trail in response"
    results.append(r)

    if place_id:
        r, _ = test_endpoint("Delete Safe Place", f"{BASE}/users/{user_id}/safe-places/{place_id}", method="DELETE")
        results.append(r)

    # Summary
    passed = sum(1 for x in results if x)
    total = len(results)
    print("\n==========================================")
    print(f"VERIFICATION SUMMARY: {passed}/{total} Passed ({round(passed/total*100)}%)")
    print("==========================================\n")
    return passed == total

if __name__ == "__main__":
    run_all_tests()
