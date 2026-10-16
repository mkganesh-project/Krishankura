from datetime import date, timedelta
import asyncio
import httpx


# --- Syllabus Helper Functions & Constants (Modules 1-3) ---

def is_leap_year(year):
    """Check if a year is a leap year using arithmetic modulus (Module 2)."""
    return (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)


def get_days_in_month(year, month):
    """Return number of days in a month using conditionals and list (Modules 1, 2, 3)."""
    if month == 2:
        return 29 if is_leap_year(year) else 28
    if month in (4, 6, 9, 11):
        return 30
    return 31


MONTH_NAMES = [
    "",
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December",
]

WMO_WEATHER_MAP = {
    0: ("Clear Sky", "ಸ್ವಚ್ಛ ಆಕಾಶ", "☀️", "Ideal conditions for field spraying, tillage, and harvesting.", "ಸಿಂಪರಣೆ, ಉಳುಮೆ ಮತ್ತು ಕೊಯ್ಲು ಕೆಲಸಗಳಿಗೆ ಉತ್ತಮ ದಿನ."),
    1: ("Mainly Clear", "ಹೆಚ್ಚಾಗಿ ಸ್ಪಷ್ಟ", "🌤️", "Good sunshine for crop photosynthesis and vegetative growth.", "ಬೆಳೆ ಬೆಳವಣಿಗೆಗೆ ಪೂರಕವಾದ ಬಿಸಿಲು ಲಭ್ಯವಿದೆ."),
    2: ("Partly Cloudy", "ಭಾಗಶಃ ಮೋಡ", "⛅", "Moderate evaporative demand. Good for general field tasks.", "ಸಾಮಾನ್ಯ ಕೃಷಿ ಕೆಲಸಗಳಿಗೆ ಉತ್ತಮ ವಾತಾವರಣ."),
    3: ("Overcast", "ಮೋಡ ಕವಿದ ವಾತಾವರಣ", "☁️", "Low evaporation. Monitor for humidity-related fungal disease risks.", "ಶಿಲೀಂಧ್ರ ರೋಗಗಳ ಬಗ್ಗೆ ನಿಗಾ ವಹಿಸಿ."),
    45: ("Foggy", "ದಟ್ಟ ಮಂಜು", "🌫️", "High surface moisture. Delay early morning foliar chemical sprays.", "ಬೆಳಗಿನ ಜಾವದ ರಾಸಾಯನಿಕ ಸಿಂಪರಣೆ ಮುಂದೂಡಿ."),
    48: ("Depositing Rime Fog", "ಹಿಮ ಮಂಜು", "🌫️", "Prolonged leaf wetness. Monitor for rust and blast.", "ತುಕ್ಕು ಮತ್ತು ಬೆಂಕಿ ರೋಗದ ಲಕ್ಷಣಗಳನ್ನು ಗಮನಿಸಿ."),
    51: ("Light Drizzle", "ತೆಳು ತುಂತುರು ಮಳೆ", "🌦️", "Light moisture on leaves. Good for transplanted saplings.", "ಸಸಿ ಮಡಿ ಮತ್ತು ನಾಟಿ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ ತೇವಾಂಶ."),
    53: ("Moderate Drizzle", "ಮಧ್ಯಮ ತುಂತುರು", "🌦️", "Delay foliar pesticide applications until leaves dry.", "ಎಲೆಗಳು ಒಣಗುವವರೆಗೆ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಬೇಡಿ."),
    55: ("Dense Drizzle", "ದಟ್ಟ ತುಂತುರು ಮಳೆ", "🌧️", "Foliage will wash off contact sprays. Hold application.", "ಸಿಂಪರಣೆ ಮಾಡಿದ ಔಷಧ ಕೊಚ್ಚಿಹೋಗುವ ಸಂಭವವಿದೆ."),
    61: ("Slight Rain", "ಸಾಧಾರಣ ಮಳೆ", "🌧️", "Natural soil moisture replenishment. Conserve in root zone.", "ಮಣ್ಣಿನಲ್ಲಿ ತೇವಾಂಶ ಸಂರಕ್ಷಣೆ ಮಾಡಿ."),
    63: ("Moderate Rain", "ಮಧ್ಯಮ ಮಳೆ", "🌧️", "Withhold irrigation and field chemical spraying.", "ನೀರಾವರಿ ಮತ್ತು ಸಿಂಪರಣೆ ಕಾರ್ಯ ನಿಲ್ಲಿಸಿ."),
    65: ("Heavy Rain", "ಭಾರೀ ಮಳೆ", "⛈️", "Risk of waterlogging in low-lying beds. Clear drainage channels.", "ನೀರು ನಿಲ್ಲದಂತೆ ಕಾಲುವೆಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ."),
    80: ("Slight Showers", "ಸಾಂದರ್ಭಿಕ ಮಳೆ", "🌦️", "Patchy showers expected. Plan field work between spells.", "ಮಳೆಯ ಬಿಡುವಿನ ವೇಳೆಯಲ್ಲಿ ಕೃಷಿ ಕೆಲಸಗಳನ್ನು ಮಾಡಿ."),
    81: ("Moderate Showers", "ಉತ್ತಮ ಮಳೆ", "🌧️", "Soil moisture recharge for rainfed crops.", "ಮಳೆಯಾಶ್ರಿತ ಬೆಳೆಗಳಿಗೆ ಅತ್ಯುತ್ತಮ ಮಣ್ಣಿನ ತೇವಾಂಶ."),
    82: ("Violent Rain Showers", "ಭಾರೀ ಗಾಳಿ ಮಳೆ", "⛈️", "Protect vegetable nurseries and clear field trenches.", "ತರಕಾರಿ ಸಸಿಮಡಿ ರಕ್ಷಿಸಿ ಮತ್ತು ಚರಂಡಿ ಸ್ವಚ್ಛಗೊಳಿಸಿ."),
    95: ("Thunderstorm", "ಗುಡುಗು ಸಹಿತ ಮಳೆ", "⛈️", "Hazardous field conditions. Secure loose structures and pause tractor operations.", "ಹೊಲದ ಕೆಲಸ ಮತ್ತು ಟ್ರ್ಯಾಕ್ಟರ್ ಕಾರ್ಯಾಚರಣೆ ನಿಲ್ಲಿಸಿ."),
}


def get_wind_direction_compass(degrees):
    """Converts wind degrees (0-360) to 8-point compass in English and Kannada."""
    if degrees is None:
        return ("Variable", "ಬದಲಾಗುವ ದಿಕ್ಕು")
    try:
        deg = float(degrees) % 360
    except (ValueError, TypeError):
        return ("Variable", "ಬದಲಾಗುವ ದಿಕ್ಕು")
    directions = [
        ("N", "ಉತ್ತರ"),
        ("NE", "ಈಶಾನ್ಯ"),
        ("E", "ಪೂರ್ವ"),
        ("SE", "ಆಗ್ನೇಯ"),
        ("S", "ದಕ್ಷಿಣ"),
        ("SW", "ನೈಋತ್ಯ"),
        ("W", "ಪಶ್ಚಿಮ"),
        ("NW", "ವಾಯುವ್ಯ"),
    ]
    idx = int((deg + 22.5) / 45) % 8
    return directions[idx]


def get_wind_scale(speed_kmh):
    """Converts wind speed (km/h) to Beaufort scale description in English and Kannada."""
    try:
        spd = float(speed_kmh or 0)
    except (ValueError, TypeError):
        spd = 0.0
    if spd < 2.0:
        return ("Calm", "ಶಾಂತ ಗಾಳಿ")
    elif spd <= 11.0:
        return ("Light Breeze", "ಮಂದ ಮಾರುತ")
    elif spd <= 20.0:
        return ("Gentle Breeze", "ಸೌಮ್ಯ ಗಾಳಿ")
    elif spd <= 29.0:
        return ("Moderate Breeze", "ಮಧ್ಯಮ ಗಾಳಿ")
    elif spd <= 39.0:
        return ("Fresh Breeze", "ಬಲವಾದ ಗಾಳಿ")
    else:
        return ("Strong Wind", "ಬಿರುಗಾಳಿ")


async def get_environment(latitude, longitude):
    today = date.today()

    # Use data up to 5 days ago to avoid incomplete recent records.
    end_date = today - timedelta(days=5)
    start_date = end_date - timedelta(days=365 * 5)

    async with httpx.AsyncClient(timeout=30) as client:

        # 1. Get past 7 days and future 7 days weather forecast + live soil physics
        forecast_response = await client.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": latitude,
                "longitude": longitude,
                "current": (
                    "temperature_2m,"
                    "relative_humidity_2m,"
                    "apparent_temperature,"
                    "precipitation,"
                    "rain,"
                    "weather_code,"
                    "cloud_cover,"
                    "surface_pressure,"
                    "wind_speed_10m,"
                    "wind_direction_10m,"
                    "is_day"
                ),
                "daily": (
                    "precipitation_sum,"
                    "precipitation_probability_max,"
                    "temperature_2m_max,"
                    "temperature_2m_min,"
                    "weather_code,"
                    "wind_speed_10m_max,"
                    "et0_fao_evapotranspiration"
                ),
                "hourly": (
                    "soil_temperature_0cm,"
                    "soil_temperature_6cm,"
                    "soil_moisture_0_to_1cm,"
                    "soil_moisture_1_to_3cm"
                ),
                "past_days": 7,
                "forecast_days": 7,
                "timezone": "auto",
            },
        )
        forecast_response.raise_for_status()

        # 2. Get historical weather data
        history_response = await client.get(
            "https://archive-api.open-meteo.com/v1/archive",
            params={
                "latitude": latitude,
                "longitude": longitude,
                "start_date": start_date.isoformat(),
                "end_date": end_date.isoformat(),
                "daily": (
                    "precipitation_sum,"
                    "temperature_2m_max,"
                    "temperature_2m_min"
                ),
                "timezone": "auto",
            },
        )
        history_response.raise_for_status()

        # 3. Get elevation (optional; the API may be temporarily unavailable)
        elevation_m = None
        try:
            elevation_response = await client.get(
                "https://api.open-meteo.com/v1/elevation",
                params={
                    "latitude": latitude,
                    "longitude": longitude,
                },
            )
            elevation_response.raise_for_status()
            elevation_data = elevation_response.json()
            values = elevation_data.get("elevation", [])
            if values and values[0] is not None:
                elevation_m = values[0]
        except (httpx.HTTPError, ValueError, KeyError):
            # Continue without elevation if this request fails.
            elevation_m = None

    forecast = forecast_response.json()
    historical = history_response.json()

    daily = historical["daily"]
    dates = daily["time"]
    rainfall_values = daily["precipitation_sum"]

    # Group rainfall and temperature by month and year using standard dictionaries (Module 3).
    monthly_data = {}
    yearly_data = {}
    monthly_max_temps = {}
    monthly_min_temps = {}
    yearly_max_temps = {}
    yearly_min_temps = {}

    for i in range(len(dates)):
        day_string = dates[i]
        month_key = day_string[:7]  # String slice YYYY-MM (Module 2)
        year = int(day_string[:4])   # Type conversion to int (Module 1)
        rainfall = rainfall_values[i]
        max_temp = daily["temperature_2m_max"][i]
        min_temp = daily["temperature_2m_min"][i]

        if rainfall is not None:
            if month_key not in monthly_data:
                monthly_data[month_key] = []
            monthly_data[month_key].append(rainfall)

            if year not in yearly_data:
                yearly_data[year] = []
            yearly_data[year].append(rainfall)

        if max_temp is not None:
            if month_key not in monthly_max_temps:
                monthly_max_temps[month_key] = []
            monthly_max_temps[month_key].append(max_temp)

            if year not in yearly_max_temps:
                yearly_max_temps[year] = []
            yearly_max_temps[year].append(max_temp)

        if min_temp is not None:
            if month_key not in monthly_min_temps:
                monthly_min_temps[month_key] = []
            monthly_min_temps[month_key].append(min_temp)

            if year not in yearly_min_temps:
                yearly_min_temps[year] = []
            yearly_min_temps[year].append(min_temp)

    # 4. Calculate rainfall totals for individual months.
    monthly_rainfall = []

    for month_key in sorted(monthly_data.keys()):
        parts = month_key.split("-")
        year = int(parts[0])
        month = int(parts[1])
        expected_days = get_days_in_month(year, month)

        # Check whether the requested date range covers the full month.
        expected_start = f"{year:04d}-{month:02d}-01"
        expected_end = f"{year:04d}-{month:02d}-{expected_days:02d}"

        dates_in_month = []
        for day_string in dates:
            if day_string.startswith(month_key):
                dates_in_month.append(day_string)

        month_rainfall_list = monthly_data.get(month_key, [])

        complete_month = (
            len(dates_in_month) == expected_days
            and min(dates_in_month) == expected_start
            and max(dates_in_month) == expected_end
            and len(month_rainfall_list) == expected_days
        )

        monthly_rainfall.append({
            "month": month_key,
            "rainfall_mm": round(
                sum(month_rainfall_list), 1
            ),
            "days_with_data": len(month_rainfall_list),
            "complete_month": bool(complete_month),
        })

    # 5. Calculate rainfall totals for individual years.
    yearly_rainfall = []

    for year in sorted(yearly_data.keys()):
        expected_days = 366 if is_leap_year(year) else 365
        expected_start = f"{year}-01-01"
        expected_end = f"{year}-12-31"

        dates_in_year = []
        for day_string in dates:
            if day_string.startswith(str(year)):
                dates_in_year.append(day_string)

        year_rainfall_list = yearly_data.get(year, [])

        complete_year = (
            len(dates_in_year) == expected_days
            and min(dates_in_year) == expected_start
            and max(dates_in_year) == expected_end
            and len(year_rainfall_list) == expected_days
        )

        yearly_rainfall.append({
            "year": year,
            "rainfall_mm": round(sum(year_rainfall_list), 1),
            "days_with_data": len(year_rainfall_list),
            "complete_year": bool(complete_year),
        })

    # 6. Calculate average rainfall for each calendar month.
    # Only use complete months to avoid misleading averages.
    monthly_totals = {}

    for record in monthly_rainfall:
        if record["complete_month"]:
            month_number = int(record["month"].split("-")[1])
            if month_number not in monthly_totals:
                monthly_totals[month_number] = []
            monthly_totals[month_number].append(
                record["rainfall_mm"]
            )

    average_rainfall_by_month = []

    for month_number in range(1, 13):
        totals = monthly_totals.get(month_number, [])

        average_rainfall_by_month.append({
            "month": MONTH_NAMES[month_number],
            "average_rainfall_mm": (
                round(sum(totals) / len(totals), 1)
                if totals else None
            ),
            "years_of_data": len(totals),
        })

    # Average daily maximum and minimum temperatures for
    # each calendar month, using complete months only.
    average_temperature_by_month = []
    for month_number in range(1, 13):
        max_values = []
        min_values = []
        for record in monthly_rainfall:
            if not record["complete_month"]:
                continue
            parts = record["month"].split("-")
            year = int(parts[0])
            month = int(parts[1])
            if month != month_number:
                continue
            expected_days = get_days_in_month(year, month)
            max_values_for_month = monthly_max_temps.get(
                record["month"], []
            )
            min_values_for_month = monthly_min_temps.get(
                record["month"], []
            )
            if (
                len(max_values_for_month) == expected_days
                and len(min_values_for_month) == expected_days
            ):
                max_values.append(
                    sum(max_values_for_month) / expected_days
                )
                min_values.append(
                    sum(min_values_for_month) / expected_days
                )
        average_temperature_by_month.append({
            "month": MONTH_NAMES[month_number],
            "average_daily_max_c": (
                round(sum(max_values) / len(max_values), 1)
                if max_values else None
            ),
            "average_daily_min_c": (
                round(sum(min_values) / len(min_values), 1)
                if min_values else None
            ),
            "years_of_data": len(max_values),
        })

    # Annual averages use complete calendar years only.
    annual_temperature = []
    for record in yearly_rainfall:
        if not record["complete_year"]:
            continue
        year = record["year"]
        expected_days = 366 if is_leap_year(year) else 365
        max_values = yearly_max_temps.get(year, [])
        min_values = yearly_min_temps.get(year, [])
        if (
            len(max_values) == expected_days
            and len(min_values) == expected_days
        ):
            annual_temperature.append({
                "year": year,
                "average_daily_max_c": round(
                    sum(max_values) / expected_days, 1
                ),
                "average_daily_min_c": round(
                    sum(min_values) / expected_days, 1
                ),
                "days_of_data": expected_days,
            })

    # 7. Calculate the average annual rainfall using only
    # complete calendar years.
    complete_year_totals = [
        record["rainfall_mm"]
        for record in yearly_rainfall
        if record["complete_year"]
    ]

    average_annual_rainfall = (
        round(
            sum(complete_year_totals)
            / len(complete_year_totals),
            1,
        )
        if complete_year_totals else None
    )

    # 8. Hourly soil physics metrics (surface & root zone)
    hourly = forecast.get("hourly", {})
    s_temp0 = [x for x in hourly.get("soil_temperature_0cm", []) if x is not None]
    s_temp6 = [x for x in hourly.get("soil_temperature_6cm", []) if x is not None]
    s_moist0 = [x for x in hourly.get("soil_moisture_0_to_1cm", []) if x is not None]
    s_moist3 = [x for x in hourly.get("soil_moisture_1_to_3cm", []) if x is not None]

    surf_temp = round(s_temp0[-1], 1) if s_temp0 else 24.5
    sub_temp = round(s_temp6[-1], 1) if s_temp6 else 25.0
    surf_moist = round(s_moist0[-1] * 100, 1) if s_moist0 else 20.0
    sub_moist = round(s_moist3[-1] * 100, 1) if s_moist3 else 22.0

    if surf_moist < 12.0:
        moist_status = "Dry"
        moist_status_kn = "ಒಣ ಮಣ್ಣು"
        moist_advisory = "Surface moisture is low. Supplementary irrigation recommended before sowing."
        moist_advisory_kn = "ಮೇಲ್ಮೈ ತೇವಾಂಶ ಕಡಿಮೆಯಾಗಿದೆ. ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಪೂರಕ ನೀರಾವರಿ ನೀಡಿ."
    elif surf_moist <= 30.0:
        moist_status = "Optimal"
        moist_status_kn = "ಅತ್ಯುತ್ತಮ ತೇವಾಂಶ"
        moist_advisory = "Optimal moisture retention for root aeration, nutrient uptake, and seed germination."
        moist_advisory_kn = "ಬೇರಿನ ಉಸಿರಾಟ, ಪೋಷಕಾಂಶ ಹೀರುವಿಕೆ ಮತ್ತು ಬೀಜ ಮೊಳಕೆಯೊಡೆಯಲು ಸೂಕ್ತ ತೇವಾಂಶ."
    else:
        moist_status = "Moist / Saturated"
        moist_status_kn = "ಅಧಿಕ ತೇವಾಂಶ / ಜವುಗು"
        moist_advisory = "High soil moisture content. Ensure proper field furrow drainage."
        moist_advisory_kn = "ಮಣ್ಣಿನಲ್ಲಿ ಅಧಿಕ ತೇವಾಂಶವಿದೆ. ಜಮೀನಿನಲ್ಲಿ ನೀರು ಬಸಿದುಹೋಗಲು ಚರಂಡಿ ವ್ಯವಸ್ಥೆ ಮಾಡಿ."

    soil_metrics = {
        "surface_soil_temperature_c": surf_temp,
        "subsurface_soil_temperature_c": sub_temp,
        "surface_soil_moisture_pct": surf_moist,
        "subsurface_soil_moisture_pct": sub_moist,
        "moisture_status": moist_status,
        "moisture_status_kannada": moist_status_kn,
        "moisture_advisory": moist_advisory,
        "moisture_advisory_kannada": moist_advisory_kn,
        "source": "Open-Meteo Land Surface Model & Soil Physics"
    }

    # Partition 14-day window into Past 7 Days (Observed) and Future 7 Days (Forecast)
    f_daily = forecast.get("daily", {})
    daily_times = f_daily.get("time", [])
    today_iso = today.isoformat()

    past_7_days = []
    future_7_days = []

    for idx, d_str in enumerate(daily_times):
        max_t = f_daily["temperature_2m_max"][idx] if idx < len(f_daily["temperature_2m_max"]) else 30.0
        min_t = f_daily["temperature_2m_min"][idx] if idx < len(f_daily["temperature_2m_min"]) else 20.0
        r_sum = f_daily["precipitation_sum"][idx] if idx < len(f_daily["precipitation_sum"]) else 0.0
        r_prob = f_daily.get("precipitation_probability_max", [0] * len(daily_times))[idx] if idx < len(f_daily.get("precipitation_probability_max", [])) else 0
        w_c = f_daily.get("weather_code", [0] * len(daily_times))[idx] if idx < len(f_daily.get("weather_code", [])) else 0

        cond_tuple = WMO_WEATHER_MAP.get(w_c, ("Fair", "ಸಾಧಾರಣ ವಾತಾವರಣ", "🌤️", "Standard agricultural conditions.", "ಸಾಮಾನ್ಯ ಕೃಷಿ ವಾತಾವರಣ."))
        cond_name, cond_kn, cond_icon, cond_adv, cond_adv_kn = cond_tuple

        # Format human friendly day label
        try:
            from datetime import datetime
            dt_obj = datetime.strptime(d_str, "%Y-%m-%d")
            day_name = "Today" if d_str == today_iso else dt_obj.strftime("%a, %d %b")
            short_day = "Today" if d_str == today_iso else dt_obj.strftime("%a")
        except Exception:
            day_name = d_str
            short_day = d_str

        day_dict = {
            "date": d_str,
            "day_name": day_name,
            "day_name_kannada": "ಇಂದು" if d_str == today_iso else day_name,
            "short_day": short_day,
            "max_temperature_c": round(max_t, 1) if max_t is not None else 30.0,
            "min_temperature_c": round(min_t, 1) if min_t is not None else 20.0,
            "rainfall_mm": round(r_sum, 1) if r_sum is not None else 0.0,
            "rain_probability_pct": int(r_prob) if r_prob is not None else 0,
            "weather_code": w_c,
            "condition": cond_name,
            "condition_kannada": cond_kn,
            "icon": cond_icon,
            "advisory": cond_adv,
            "advisory_kannada": cond_adv_kn
        }

        if d_str < today_iso:
            past_7_days.append(day_dict)
        else:
            future_7_days.append(day_dict)

    # 9. Extract Live Current Weather & Agro-Meteorological Advisories
    cur_data = forecast.get("current", {})
    w_code = cur_data.get("weather_code", 0)
    w_info = WMO_WEATHER_MAP.get(
        w_code,
        ("Fair", "ಸಾಧಾರಣ ವಾತಾವರಣ", "🌤️", "Favorable conditions for routine farm operations.", "ಸಾಮಾನ್ಯ ಕೃಷಿ ಕೆಲಸಗಳಿಗೆ ಉತ್ತಮ ವಾತಾವರಣ.")
    )
    cond_en, cond_kn, icon, adv_en, adv_kn = w_info

    cur_temp = round(float(cur_data.get("temperature_2m", 28.0)), 1)
    apparent_temp = round(float(cur_data.get("apparent_temperature", cur_temp)), 1)
    rel_humidity = int(cur_data.get("relative_humidity_2m", 65))
    precip_rate = round(float(cur_data.get("precipitation", 0.0)), 1)
    wind_spd = round(float(cur_data.get("wind_speed_10m", 12.0)), 1)
    wind_dir = cur_data.get("wind_direction_10m", 0)
    wind_compass_en, wind_compass_kn = get_wind_direction_compass(wind_dir)
    wind_scale_en, wind_scale_kn = get_wind_scale(wind_spd)
    wind_display_en = f"{wind_spd} km/h • {wind_scale_en} ({wind_compass_en})"
    wind_display_kn = f"{wind_spd} ಕಿ.ಮೀ/ಗಂ • {wind_scale_kn} ({wind_compass_kn})"

    # Today's diurnal temperature window
    if future_7_days:
        today_min_temp = future_7_days[0]["min_temperature_c"]
        today_max_temp = future_7_days[0]["max_temperature_c"]
    else:
        today_min_temp = round(cur_temp - 5, 1)
        today_max_temp = round(cur_temp + 5, 1)
    diurnal_window = f"{today_min_temp}°C – {today_max_temp}°C"

    # Cumulative upcoming 7-day rainfall
    forecast_7d_rain = round(sum(d.get("rainfall_mm", 0.0) for d in future_7_days), 1)

    # Real Agro-Meteorological Spray Safety
    if precip_rate > 0.1:
        is_spray_safe = False
        spray_status_en = "Spraying Not Safe (Active Rain)"
        spray_status_kn = "ಸಿಂಪರಣೆಗೆ ಸೂಕ್ತವಲ್ಲ (ಮಳೆ ಸುರಿಯುತ್ತಿದೆ)"
        spray_advisory_en = f"Active rain ({precip_rate} mm/h) will wash off agrochemicals. Delay until foliage dries completely."
        spray_advisory_kn = f"ಪ್ರಸ್ತುತ {precip_rate} ಮಿ.ಮೀ/ಗಂ ಮಳೆಯಾಗುತ್ತಿರುವುದರಿಂದ ಸಿಂಪರಣೆ ಬೇಡ. ಗಿಡಗಳು ಸಂಪೂರ್ಣ ಒಣಗಿದ ನಂತರವೇ ಸಿಂಪಡಿಸಿ."
    elif wind_spd > 20.0:
        is_spray_safe = False
        spray_status_en = "High Drift Risk (High Wind Speed)"
        spray_status_kn = "ಸಿಂಪರಣೆಗೆ ಸೂಕ್ತವಲ್ಲ (ಹೆಚ್ಚಿನ ಗಾಳಿಯ ವೇಗ)"
        spray_advisory_en = f"High wind speed ({wind_spd} km/h) causes severe pesticide spray drift. Wait for calmer morning/evening hours."
        spray_advisory_kn = f"ಗಾಳಿಯ ವೇಗ {wind_spd} ಕಿ.ಮೀ/ಗಂ ಇರುವುದರಿಂದ ಸಿಂಪರಣಾ ಹನಿಗಳು ಪಕ್ಕದ ಜಮೀನಿಗೆ ಹರಡುತ್ತವೆ. ಗಾಳಿ ಕಡಿಮೆಯಾದಾಗ ಮುಂಜಾನೆ ಅಥವಾ ಸಂಜೆ ಸಿಂಪಡಿಸಿ."
    else:
        is_spray_safe = True
        spray_status_en = "Optimal for Foliar & Bio Spraying"
        spray_status_kn = "ಪೋಷಕಾಂಶ & ಕೀಟನಾಶಕ ಸಿಂಪರಣೆಗೆ ಪ್ರಶಸ್ತ ಸಮಯ"
        spray_advisory_en = f"Safe conditions ({wind_spd} km/h wind, 0.0 mm/h rain). Best between 7:00–10:00 AM or 4:30–6:30 PM."
        spray_advisory_kn = f"ಉತ್ತಮ ವಾತಾವರಣ ({wind_spd} ಕಿ.ಮೀ/ಗಂ ಗಾಳಿ, ಮಳೆಯಿಲ್ಲ). ಮುಂಜಾನೆ (೭-೧೦) ಅಥವಾ ಸಂಜೆ (೪:೩೦-೬:೩೦) ಸಿಂಪಡಿಸುವುದು ಸೂಕ್ತ."

    # Rain subtext & monsoon advisory
    if precip_rate > 0.0:
        rain_rate_subtext_en = f"Live: {precip_rate} mm/h • Rain in progress"
        rain_rate_subtext_kn = f"ಪ್ರಸ್ತುತ: {precip_rate} ಮಿ.ಮೀ/ಗಂ • ಮಳೆ ಸುರಿಯುತ್ತಿದೆ"
    else:
        rain_rate_subtext_en = "Live: 0.0 mm/h • No active rainfall"
        rain_rate_subtext_kn = "ಪ್ರಸ್ತುತ: ೦.೦ ಮಿ.ಮೀ/ಗಂ • ಮಳೆಯಿಲ್ಲ"

    if forecast_7d_rain > 50.0:
        monsoon_advisory_en = f"Heavy rainfall forecast ({forecast_7d_rain} mm in 7 days). Clear drainage trenches to prevent root waterlogging."
        monsoon_advisory_kn = f"ಮುಂದಿನ ೭ ದಿನಗಳಲ್ಲಿ ಭಾರೀ ಮಳೆಯ ಮುನ್ಸೂಚನೆ ({forecast_7d_rain} ಮಿ.ಮೀ). ಬೇರು ಕೊಳೆಯದಂತೆ ಜಮೀನಿನಲ್ಲಿ ನೀರು ಬಸಿದುಹೋಗಲು ಕಾಲುವೆ ಸಿದ್ಧಪಡಿಸಿ."
    elif forecast_7d_rain > 15.0:
        monsoon_advisory_en = f"Moderate cumulative showers ({forecast_7d_rain} mm in 7 days). Excellent moisture for sowing and fertilizer uptake."
        monsoon_advisory_kn = f"ಮುಂದಿನ ೭ ದಿನಗಳಲ್ಲಿ ಉತ್ತಮ ಮಳೆ ನಿರೀಕ್ಷೆ ({forecast_7d_rain} ಮಿ.ಮೀ). ಬಿತ್ತನೆ ಮತ್ತು ಗೊಬ್ಬರ ಹೀರಿಕೊಳ್ಳಲು ಪೂರಕ ತೇವಾಂಶ."
    elif forecast_7d_rain > 2.0:
        monsoon_advisory_en = f"Light passing showers ({forecast_7d_rain} mm in 7 days). Adequate for standing crops; conserve root moisture."
        monsoon_advisory_kn = f"ಮುಂದಿನ ೭ ದಿನಗಳಲ್ಲಿ ಸಾಧಾರಣ ತುಂತುರು ಮಳೆ ({forecast_7d_rain} ಮಿ.ಮೀ). ಬೇರಿನ ವಲಯದಲ್ಲಿ ತೇವಾಂಶ ಸಂರಕ್ಷಿಸಿ."
    else:
        monsoon_advisory_en = f"Dry spell forecast ({forecast_7d_rain} mm in 7 days). Maintain regular drip / furrow irrigation schedules."
        monsoon_advisory_kn = f"ಮುಂದಿನ ೭ ದಿನಗಳಲ್ಲಿ ಒಣ ಹವೆ ಮುನ್ಸೂಚನೆ ({forecast_7d_rain} ಮಿ.ಮೀ). ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಬೆಳೆಗಳಿಗೆ ನೀರುಣಿಸಿ."

    # Thermal subtext & advisory
    temp_subtext_en = f"Live: {cur_temp}°C (Feels like {apparent_temp}°C)"
    temp_subtext_kn = f"ಪ್ರಸ್ತುತ: {cur_temp}°C (ಅನುಭವ: {apparent_temp}°C)"

    if today_max_temp >= 36.0:
        thermal_advisory_en = f"High daytime heat ({today_max_temp}°C). Provide light protective irrigation and mulch to protect sensitive seedlings."
        thermal_advisory_kn = f"ಹೆಚ್ಚಿನ ತಾಪಮಾನ ({today_max_temp}°C). ಬಿಸಿಲಿನ ಝಳದಿಂದ ಸಸಿಗಳನ್ನು ರಕ್ಷಿಸಲು ಹಗುರ ನೀರಾವರಿ ಮತ್ತು ಮಲ್ಚಿಂಗ್ ಮಾಡಿ."
    elif today_min_temp <= 14.0:
        thermal_advisory_en = f"Cool nights ({today_min_temp}°C). Watch for cold dew condensation; favorable for rabi crops."
        thermal_advisory_kn = f"ರಾತ್ರಿ ತಂಪು ವಾತಾವರಣ ({today_min_temp}°C). ಹಿಂಗಾರು ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ, ತರಕಾರಿಗಳಲ್ಲಿ ಇಬ್ಬನಿ ರೋಗಗಳ ಬಗ್ಗೆ ನಿಗಾ ವಹಿಸಿ."
    else:
        thermal_advisory_en = f"Optimal temperature diurnal range ({diurnal_window}) with {rel_humidity}% humidity for steady crop growth."
        thermal_advisory_kn = f"ಬೆಳೆ ಬೆಳವಣಿಗೆಗೆ ಅತ್ಯುತ್ತಮ ತಾಪಮಾನ ವ್ಯಾಪ್ತಿ ({today_min_temp}°C – {today_max_temp}°C) ಮತ್ತು {rel_humidity}% ತೇವಾಂಶ."

    current_weather = {
        "temperature_c": cur_temp,
        "apparent_temperature_c": apparent_temp,
        "relative_humidity": rel_humidity,
        "precipitation_rate_mmh": precip_rate,
        "surface_pressure_hpa": cur_data.get("surface_pressure", 1010.0),
        "wind_speed_kmh": wind_spd,
        "wind_direction_deg": wind_dir,
        "wind_direction_compass": wind_compass_en,
        "wind_direction_compass_kannada": wind_compass_kn,
        "wind_scale": wind_scale_en,
        "wind_scale_kannada": wind_scale_kn,
        "wind_display_en": wind_display_en,
        "wind_display_kn": wind_display_kn,
        "weather_code": w_code,
        "condition": cond_en,
        "condition_kannada": cond_kn,
        "icon": icon,
        "advisory": adv_en,
        "advisory_kannada": adv_kn,
        "today_min_temp_c": today_min_temp,
        "today_max_temp_c": today_max_temp,
        "diurnal_window": diurnal_window,
        "temp_subtext_en": temp_subtext_en,
        "temp_subtext_kn": temp_subtext_kn,
        "thermal_advisory_en": thermal_advisory_en,
        "thermal_advisory_kn": thermal_advisory_kn,
        "forecast_7d_rainfall_mm": forecast_7d_rain,
        "rain_rate_subtext_en": rain_rate_subtext_en,
        "rain_rate_subtext_kn": rain_rate_subtext_kn,
        "monsoon_advisory_en": monsoon_advisory_en,
        "monsoon_advisory_kn": monsoon_advisory_kn,
        "spray_safe": is_spray_safe,
        "spray_status_en": spray_status_en,
        "spray_status_kn": spray_status_kn,
        "spray_advisory_en": spray_advisory_en,
        "spray_advisory_kn": spray_advisory_kn,
    }

    # 10. Return everything in one structured result.
    valid_rainfall = [
        value for value in rainfall_values
        if value is not None
    ]

    return {
        "coordinates": {
            "latitude": latitude,
            "longitude": longitude,
        },

        "elevation_m": elevation_m,

        "current_weather": current_weather,
        "past_7_days": past_7_days,
        "forecast_7_days_list": future_7_days,
        "soil_metrics": soil_metrics,
        "forecast_7_days": forecast["daily"],

        "historical_rainfall": {
            "period_start": start_date.isoformat(),
            "period_end": end_date.isoformat(),

            "total_rainfall_mm": round(
                sum(valid_rainfall), 1
            ),

            "valid_days": len(valid_rainfall),

            "average_annual_rainfall_mm":
                average_annual_rainfall,

            "monthly_rainfall": monthly_rainfall,

            "yearly_rainfall": yearly_rainfall,

            "average_rainfall_by_month":
                average_rainfall_by_month,

            "average_temperature_by_month":
                average_temperature_by_month,

            "annual_temperature":
                annual_temperature,
        },

        "sources": {
            "forecast": "Open-Meteo Forecast API",
            "historical": "Open-Meteo Historical Weather API",
            "elevation": "Open-Meteo Elevation API",
            "soil_physics": "Open-Meteo Land Surface Reanalysis",
        },
    }


if __name__ == "__main__":
    print("Fetching environmental data...")

    result = asyncio.run(
        get_environment(12.2958, 76.6394)
    )

    print("\n--- ENVIRONMENTAL DATA ---")
    print("Elevation:", result["elevation_m"], "m")

    rainfall = result["historical_rainfall"]

    print(
        "\nTotal rainfall over historical period:",
        rainfall["total_rainfall_mm"],
        "mm",
    )

    print(
        "Average annual rainfall:",
        rainfall["average_annual_rainfall_mm"],
        "mm",
    )

    print("\n--- AVERAGE RAINFALL BY MONTH ---")

    for item in rainfall["average_rainfall_by_month"]:
        print(
            item["month"],
            ":",
            item["average_rainfall_mm"],
            "mm",
            f'({item["years_of_data"]} complete months)',
        )

    print("\n--- AVERAGE TEMPERATURE BY MONTH ---")
    for item in result["historical_rainfall"][
        "average_temperature_by_month"
    ]:
        print(item)

    print("\n--- ANNUAL TEMPERATURE AVERAGES ---")
    for item in result["historical_rainfall"]["annual_temperature"]:
        print(item)

    print("\n--- YEARLY RAINFALL ---")

    for item in rainfall["yearly_rainfall"]:
        status = (
            "Complete year"
            if item["complete_year"]
            else "Partial year or missing data"
        )

        print(
            item["year"],
            ":",
            item["rainfall_mm"],
            "mm -",
            status,
        )
