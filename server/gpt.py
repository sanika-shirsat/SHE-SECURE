import requests
import pandas as pd
from sklearn.preprocessing import MinMaxScaler

# =====================================================
# CONFIGURATION
# =====================================================
API_KEY = "579b464db66ec23bdd000001faf399233f5340bb6588402a08c1cd18"
BASE_URL = "https://api.data.gov.in/resource/"

RESOURCE_WOMEN = "a7c80974-6e60-4ecb-b07f-4cec770f8cf1"
RESOURCE_CHILDREN = "2106670b-2d5f-4972-9d11-d7a72c5f5cad"
RESOURCE_VIOLENT = "477d1f40-63d7-46d4-80fc-750bb45a2ab3"

# =====================================================
# FETCH FUNCTION
# =====================================================
def fetch_data(resource_id, filters=None, limit=1000):
    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": limit
    }
    if filters:
        for k, v in filters.items():
            params[f"filters[{k}]"] = v

    url = BASE_URL + resource_id
    response = requests.get(url, params=params)
    print(f"Fetched {resource_id} → Status:", response.status_code)
    return pd.DataFrame(response.json()["records"])

# =====================================================
# 1️⃣ CRIMES AGAINST WOMEN
# =====================================================
women_df = fetch_data(RESOURCE_WOMEN)
women_df = women_df[women_df["state_ut"] == "Maharashtra"]

women_total_col = [c for c in women_df.columns if "total_crime_against_women" in c][0]

women_df = women_df[["district", women_total_col]]
women_df.columns = ["area", "crime_against_women"]
women_df["crime_against_women"] = pd.to_numeric(
    women_df["crime_against_women"], errors="coerce"
)

# =====================================================
# 2️⃣ CRIMES AGAINST CHILDREN (FIXED)
# =====================================================
children_df = fetch_data(RESOURCE_CHILDREN)
children_df = children_df[children_df["state_ut"] == "Maharashtra"]

# 🔑 auto-detect TOTAL crime column
child_total_col = [c for c in children_df.columns if "total" in c.lower()][0]

children_df = children_df[["district", child_total_col]]
children_df.columns = ["area", "crime_against_children"]
children_df["crime_against_children"] = pd.to_numeric(
    children_df["crime_against_children"], errors="coerce"
)

# =====================================================
# 3️⃣ VIOLENT CRIMES (CITY-WISE, 2022)
# =====================================================
violent_df = fetch_data(RESOURCE_VIOLENT, filters={"year": "2022"})
violent_df = violent_df[violent_df["state_ut"] == "Maharashtra"]

violent_col = [c for c in violent_df.columns if "violent" in c.lower()][0]

violent_df = violent_df[["city", violent_col]]
violent_df.columns = ["area", "violent_crime"]
violent_df["violent_crime"] = pd.to_numeric(
    violent_df["violent_crime"], errors="coerce"
)

# =====================================================
# 4️⃣ MERGE ALL DATA
# =====================================================
df = women_df.merge(children_df, on="area", how="left")
df = df.merge(violent_df, on="area", how="left")
df.fillna(0, inplace=True)

print("\nMerged Dataset Sample:")
print(df.head())

# =====================================================
# 5️⃣ NORMALIZE & AI RISK SCORE
# =====================================================
scaler = MinMaxScaler()

df[[
    "crime_against_women",
    "crime_against_children",
    "violent_crime"
]] = scaler.fit_transform(
    df[[
        "crime_against_women",
        "crime_against_children",
        "violent_crime"
    ]]
)

df["risk_score"] = (
    0.6 * df["crime_against_women"] +
    0.25 * df["violent_crime"] +
    0.15 * df["crime_against_children"]
)

# =====================================================
# 6️⃣ CLASSIFY ZONES
# =====================================================
q1 = df["risk_score"].quantile(0.33)
q2 = df["risk_score"].quantile(0.66)

def classify(x):
    if x > q2:
        return "High Risk"
    elif x > q1:
        return "Medium Risk"
    else:
        return "Low Risk"

df["zone"] = df["risk_score"].apply(classify)

print("\nFinal Zones:")
print(df.sort_values("risk_score", ascending=False).head(10))

# =====================================================
# 7️⃣ SAVE OUTPUT
# =====================================================
df.to_csv("server/models/maharashtra_safe_zones_final.csv", index=False)
print("\nSaved → server/models/maharashtra_safe_zones_final.csv")
