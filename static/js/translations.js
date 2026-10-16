/**
 * KrishiMitra AI - Dual Language Translation & Localization Engine (English <-> Kannada)
 * High-precision agronomic translations aligned with Karnataka Department of Agriculture,
 * Krishi Marata Vahini, UAS Dharwad, and ICAR.
 */

(function () {
    "use strict";

    // 1. Structured Translation Dictionary by Key
    const UI_TRANSLATIONS = {
        en: {
            "app.title": "Krishankura AI",
            "app.brand": "Krishankura",
            "app.tagline": "Precision Agritech",
            "nav.home": "🏠 Home",
            "nav.markets": "📊 Market Prices",
            "nav.guidance": "🌾 Crop Guidance",
            "nav.weather": "🌦️ Weather & Climate",
            "nav.schemes": "🏛️ Schemes",
            "nav.chatbot": "🎙️ AI Voice",
            "header.season_prefix": "🌱 Season:",
            "header.profile": "Farmer Profile",
            "hero.badge": "Empowering Indian Farmers with Verified Agricultural Science",
            "hero.title": "Better Farming. Better Markets. Better Tomorrow.",
            "hero.subtitle": "Krishankura AI combines ICAR scientific packages, live APMC mandi prices from Krishi Marata Vahini, Google Earth Engine digital soil mapping, and native bilingual voice assistance for small and marginal farmers.",
            "hero.stat_msp": "2024-25 MSP Benchmarks",
            "hero.stat_soil": "Soil & Climate Analytics",
            "hero.stat_voice": "Sarvam AI Kannada & English Voice",
            "hero.stat_gee": "Google Earth Engine Soil Texture",
            "hero.stat_schemes": "Central & Karnataka Schemes Database",
            "services.title": "Essential Farming Services",
            "services.subtitle": "Direct access to verified agricultural intelligence, prices, and support tools.",
            "card.markets_title": "Market Prices",
            "card.markets_desc": "Compare APMC mandi rates, MSP benchmarks, and transport costs.",
            "card.markets_cta": "View Mandi Rates →",
            "card.guidance_title": "Crop Guidance",
            "card.guidance_desc": "Location-specific recommendations, soil analysis, and agronomic guidance.",
            "card.guidance_cta": "Explore Guidance →",
            "card.disease_title": "Disease Assistance",
            "card.disease_desc": "Bilingual voice diagnosis with photorealistic visual aids.",
            "card.disease_cta": "Diagnose Crops →",
            "card.weather_title": "Weather & Climate",
            "card.weather_desc": "Live Open-Meteo forecasts, 7-day rainfall, and monsoon advisory.",
            "card.weather_cta": "Check Forecast →",
            "card.schemes_title": "Government Schemes",
            "card.schemes_desc": "State and central subsidies, PM-Kisan, and crop insurance.",
            "card.schemes_cta": "Find Schemes →",
            "markets.section_title": "APMC Mandi Market Prices & Krishi Marata Vahini Intelligence",
            "markets.section_subtitle": "Official real-time mandi rates from Karnataka Department of Agricultural Marketing (Krishi Marata Vahini), 2024-25 MSP benchmarks, and 7-day/1-month historical trends.",
            "markets.source_tag": "Official Source: Krishi Marata Vahini (Govt of Karnataka)",
            "markets.search_placeholder": "Search commodities (e.g. Maize, Ragi, Tomato, Cotton)...",
            "markets.all_commodities": "All Commodities",
            "markets.all_districts": "All Districts",
            "markets.all_markets": "All Markets",
            "markets.filter_all": "Price Filter: All",
            "markets.filter_above_msp": "Above MSP (Good Price)",
            "markets.filter_near_msp": "Near MSP (Fair)",
            "markets.filter_below_msp": "Below MSP (Distress Alert)",
            "markets.reset_filters": "Reset Filters",
            "markets.msp_banner_title": "2024-25 Kharif & Rabi MSP Benchmarks Active",
            "markets.msp_banner_sub": "Official Union Cabinet Minimum Support Prices (MSP) set by CACP.",
            "markets.th_commodity": "Commodity & Variety",
            "markets.th_market": "District & Mandi Yard",
            "markets.th_arrivals": "Arrivals (Qtl)",
            "markets.th_range": "Min - Max (₹/Qtl)",
            "markets.th_modal": "Modal Price (₹/Qtl)",
            "markets.th_msp": "MSP Comparison",
            "markets.th_trend": "24h Trend",
            "markets.th_history": "Price History",
            "guidance.section_title": "Farm Geolocation & Agronomic Intelligence",
            "guidance.section_subtitle": "Accurate satellite soil classification via Google Earth Engine / SoilGrids 250m and meteorological analytics via Open-Meteo.",
            "guidance.lbl_lat": "Latitude (°N)",
            "guidance.lbl_lon": "Longitude (°E)",
            "guidance.lbl_acres": "Cultivable Area (Acres)",
            "guidance.lbl_district": "Karnataka District",
            "guidance.lbl_soil": "Soil Type",
            "guidance.soil_auto": "Auto-detect from Earth Engine (Recommended)",
            "guidance.lbl_irrigation": "Irrigation Availability",
            "guidance.irr_rainfed": "Rainfed (No Borewell)",
            "guidance.irr_borewell": "Borewell / Open Well",
            "guidance.irr_canal": "Canal Irrigation",
            "guidance.irr_drip": "Drip / Micro-Irrigation",
            "guidance.btn_save": "Save & Analyze Farm Location",
            "guidance.btn_detect": "Detect Live Location",
            "guidance.card_geo": "Farm Geolocation & Elevation",
            "guidance.lbl_village": "Village / Location",
            "guidance.lbl_elevation": "Elevation",
            "guidance.badge_gps": "Verified GPS",
            "guidance.card_soil": "Earth Engine 250m Soil Profile",
            "guidance.lbl_usda": "USDA Soil Texture",
            "guidance.lbl_clay": "Clay",
            "guidance.lbl_sand": "Sand",
            "guidance.lbl_silt": "Silt",
            "guidance.lbl_ph": "Soil pH",
            "guidance.lbl_soc": "Organic Carbon",
            "guidance.lbl_temp": "Surface Soil Temp",
            "guidance.lbl_moist": "Root Zone Moisture",
            "guidance.lbl_advisory": "Actionable Advisory",
            "guidance.card_climate": "Past & Future Climate Temperature Engine",
            "guidance.btn_forecast": "➡️ Next 7 Days (Forecast)",
            "guidance.btn_past": "⬅️ Past 7 Days (Observed)",
            "guidance.recs_title": "Scientifically Tailored Crop Recommendations",
            "guidance.recs_subtitle": "Ranked based on your specific district, detected soil texture, available irrigation, and current agro-climatic season.",
            "weather.section_title": "Live Weather & Agro-Meteorological Intelligence",
            "weather.section_subtitle": "Hyperlocal weather monitoring, 7-day cumulative rainfall projections, and agricultural field advisories.",
            "weather.api_badge": "Open-Meteo High Resolution API",
            "weather.card_rain": "Precipitation & Monsoon",
            "weather.lbl_rain_7d": "7-Day Rainfall Forecast",
            "weather.card_temp": "Temperature Range",
            "weather.lbl_temp_win": "Daily Temperature Window",
            "weather.card_spray": "Spraying & Field Advisory",
            "weather.lbl_wind": "Wind Speed & Conditions",
            "weather.ask_ai_voice": "Ask Voice Assistant",
            "weather.lbl_temp_window": "Today's Window:",
            "weather.lbl_humidity": "Humidity",
            "weather.lbl_precip": "Rainfall Rate",
            "weather.lbl_spray": "Spray Window",
            "weather.farming_impact": "Farming Impact",
            "weather.rainfall_dashboard_title": "Rainfall & Monsoon Visualization",
            "weather.rainfall_dashboard_subtitle": "7-day cumulative precipitation forecast, daily rain probabilities, and field drainage advisories.",
            "weather.rain_intensity_scale": "Rainfall Intensity Scale:",
            "weather.rainfall_barchart_title": "Daily Expected Rainfall & Probability",
            "weather.monsoon_advisory_head": "Drainage & Monsoon Action:",
            "weather.forecast_section_title": "7-Day Visual Agro-Weather Forecast",
            "weather.forecast_section_subtitle": "Daily weather cards with pictorial icons, diurnal temperature bounds, and precipitation likelihood.",
            "weather.temp_range_title": "Temperature Window Comparison",
            "weather.temp_range_subtitle": "Visual diurnal temperature ranges on a synchronized common scale across all 7 days.",
            "weather.advisories_title": "Pictorial Farming Weather Advisories",
            "weather.advisories_subtitle": "Clear, actionable agronomic recommendations driven by live atmospheric and soil measurements.",
            "weather.card_soil": "Root Zone Soil Moisture",
            "weather.action_plan_title": "Farm Weather Action Plan",
            "weather.action_plan_subtitle": "Recommended agronomic operations based on next 7-day weather pattern.",
            "chatbot.section_title": "1-to-1 Interactive Bilingual Voice Chatbot",
            "chatbot.section_subtitle": "Talk directly with Krishankura AI. Real-time voice conversion with dual Kannada and English replies in Sarvam AI human voice.",
            "chatbot.lbl_speaker": "Speaker:",
            "chatbot.lbl_voice_lang": "Voice Lang:",
            "chatbot.lbl_pace": "Pace:",
            "chatbot.btn_clear": "Clear Chat",
            "chatbot.mic_ready": "Hold to speak / Tap to record",
            "chatbot.mic_listening": "Listening... Release to send",
            "chatbot.mic_processing": "Processing voice input...",
            "chatbot.input_placeholder": "Type your farming question in Kannada or English...",
            "chatbot.btn_send": "Send",
            "schemes.section_title": "Central & Karnataka State Agricultural Schemes",
            "schemes.section_subtitle": "Verified financial subsidies, PM-Kisan installments, crop insurance (PMFBY), and machinery grants matched to your land size.",
            "schemes.tab_all": "All Schemes",
            "schemes.tab_subsidies": "Subsidies & Inputs",
            "schemes.tab_insurance": "Crop Insurance",
            "schemes.tab_machinery": "Farm Machinery",
            "schemes.tab_solar": "Solar & Micro-Irrigation",
            "schemes.tab_credit": "Credit & Direct Support",
            "schemes.lbl_benefit": "Benefit",
            "schemes.lbl_eligibility": "Eligibility",
            "schemes.lbl_documents": "Key Documents",
            "schemes.btn_apply": "Apply on Official Portal ↗",
            "schemes.ask_ai_btn": "Ask AI Voice Assistant",
            "market.section_title": "Farmer-to-Farmer Marketplace & Equipment Rental Hub",
            "market.section_subtitle": "Direct trading between verified Karnataka farmers. Rent tractors & harvesters, purchase certified seeds, or sell harvested crops at fair rates with zero middlemen fees.",
            "market.tab_all": "All Listings",
            "market.tab_rent": "Equipment for Rent",
            "market.tab_seeds": "Seeds & Inputs",
            "market.tab_produce": "Farm Produce",
            "market.btn_post": "Post a New Listing",
            "market.btn_contact": "Contact Seller",
            "profile.title": "Farmer Agronomic Profile",
            "profile.subtitle": "Stored securely in local session and SQLite for personalized advisory.",
            "profile.lbl_name": "Farmer Name",
            "profile.lbl_phone": "Registered Phone",
            "profile.lbl_location": "Farm Location",
            "profile.lbl_acres": "Operational Landholding",
            "profile.lbl_irrigation": "Irrigation Source",
            "profile.btn_close": "Close",
            "profile.btn_save": "Save Profile",
            "footer.about_title": "About Krishankura AI",
            "footer.about_desc": "An evidence-based digital agronomy platform built for Indian small and marginal farmers. Combines Google Earth Engine soil classification, Open-Meteo meteorology, Sarvam AI bilingual voice synthesis, and verified ICAR cultivation packages.",
            "footer.nav_title": "Platform Modules",
            "footer.helplines_title": "Government Agricultural Helplines",
            "footer.kcc": "Kisan Call Center (Toll-Free): 1551",
            "footer.rsk": "Raitha Samparka Kendra: 1800-425-3553",
            "footer.pmfby": "PMFBY Crop Insurance: 1800-180-1551",
            "footer.kisan_credit": "Kisan Credit Card (KCC) Support",
            "footer.privacy": "🔒 Privacy Protected",
            "footer.built_for": "🌾 Built for Indian Farmers",
            "footer.stack": "⚡ High Performance Vanilla Web Stack"
        },
        kn: {
            "app.title": "ಕೃಷಾಂಕುರ AI",
            "app.brand": "ಕೃಷಾಂಕುರ",
            "app.tagline": "ನಿಖರ ಕೃಷಿ",
            "nav.home": "🏠 ಮುಖಪುಟ",
            "nav.markets": "📊 ಮಾರುಕಟ್ಟೆ ಧಾರಣೆಗಳು",
            "nav.guidance": "🌾 ಬೆಳೆ ಮಾರ್ಗದರ್ಶನ",
            "nav.weather": "🌦️ ಹವಾಮಾನ ಮತ್ತು ಹವಾಗುಣ",
            "nav.schemes": "🏛️ ಯೋಜನೆಗಳು",
            "nav.chatbot": "🎙️ ಕೃಷಿ ಧ್ವನಿ",
            "header.season_prefix": "🌱 ಹಂಗಾಮು:",
            "header.profile": "ರೈತರ ವಿವರ",
            "hero.badge": "ವೈಜ್ಞಾನಿಕ ಕೃಷಿ ಮಾಹಿತಿಯೊಂದಿಗೆ ಭಾರತೀಯ ರೈತರ ಸಬಲೀಕರಣ",
            "hero.title": "ಉತ್ತಮ ಕೃಷಿ. ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ. ಉಜ್ವಲ ಭವಿಷ್ಯ.",
            "hero.subtitle": "ಕೃಷಾಂಕುರ AI ಕೃಷಿ ಮಾರಾಟ ವಾಹಿನಿಯ ಲೈವ್ ಎಪಿಎಂಸಿ ದರಗಳು, ಗೂಗಲ್ ಅರ್ಥ್ ಎಂಜಿನ್ ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ, ಐಸಿಎಆರ್ ಕೃಷಿ ಮಾರ್ಗಸೂಚಿ ಮತ್ತು ಕನ್ನಡ ಧ್ವನಿ ಸಹಾಯಕವನ್ನು ಒಳಗೊಂಡಿದೆ.",
            "hero.stat_msp": "೨೦೨೪-೨೫ ಎಂಎಸ್‌ಪಿ ದರಗಳು",
            "hero.stat_soil": "ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ವಿಶ್ಲೇಷಣೆ",
            "hero.stat_voice": "ಸರ್ವಂ AI ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಧ್ವನಿ",
            "hero.stat_gee": "ಗೂಗಲ್ ಅರ್ಥ್ ಎಂಜಿನ್ ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ",
            "hero.stat_schemes": "ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
            "services.title": "ಪ್ರಮುಖ ಕೃಷಿ ಸೇವೆಗಳು",
            "services.subtitle": "ಅಧಿಕೃತ ಕೃಷಿ ಮಾಹಿತಿ, ಮಾರುಕಟ್ಟೆ ದರಗಳು ಮತ್ತು ನೆರವಿನ ನೇರ ಪ್ರವೇಶ.",
            "card.markets_title": "ಮಾರುಕಟ್ಟೆ ಧಾರಣೆಗಳು",
            "card.markets_desc": "ಎಪಿಎಂಸಿ ಮಂಡಿ ದರಗಳು, ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ ಮತ್ತು ಸಾಗಣೆ ವೆಚ್ಚಗಳ ಪರಿಶೀಲನೆ.",
            "card.markets_cta": "ಮಂಡಿ ದರಗಳನ್ನು ವೀಕ್ಷಿಸಿ →",
            "card.guidance_title": "ಬೆಳೆ ಮಾರ್ಗದರ್ಶನ",
            "card.guidance_desc": "ನಿಮ್ಮ ಜಮೀನಿಗೆ ಸೂಕ್ತ ಬೆಳೆಗಳು, ಮಣ್ಣಿನ ಮಾಹಿತಿ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳು.",
            "card.guidance_cta": "ಮಾರ್ಗದರ್ಶನ ನೋಡಿ →",
            "card.disease_title": "ಬೆಳೆ ರೋಗ ಸಲಹೆ",
            "card.disease_desc": "ಚಿತ್ರಗಳೊಂದಿಗೆ ಬೆಳೆ ರೋಗ ಪತ್ತೆ ಮತ್ತು ಧ್ವನಿ ಪರಿಹಾರ.",
            "card.disease_cta": "ರೋಗ ತಪಾಸಣೆ →",
            "card.weather_title": "ಹವಾಮಾನ ಮತ್ತು ಹವಾಗುಣ",
            "card.weather_desc": "ಮುಂದಿನ ೭ ದಿನಗಳ ಮಳೆ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಕೃಷಿ ಹವಾಮಾನ ಸಲಹೆಗಳು.",
            "card.weather_cta": "ಹವಾಮಾನ ಪರಿಶೀಲಿಸಿ →",
            "card.schemes_title": "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
            "card.schemes_desc": "ಕರ್ನಾಟಕ ಮತ್ತು ಕೇಂದ್ರ ಸರ್ಕಾರದ ಸಬ್ಸಿಡಿಗಳು ಮತ್ತು ಬೆಳೆ ವಿಮೆ.",
            "card.schemes_cta": "ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ →",
            "markets.section_title": "ಎಪಿಎಂಸಿ ಮಂಡಿ ಧಾರಣೆಗಳು ಮತ್ತು ಕೃಷಿ ಮಾರಾಟ ವಾಹಿನಿ ಮಾಹಿತಿ",
            "markets.section_subtitle": "ಕರ್ನಾಟಕ ಕೃಷಿ ಮಾರಾಟ ಇಲಾಖೆಯ ಅಧಿಕೃತ ಮಂಡಿ ದರಗಳು, ಎಂಎಸ್‌ಪಿ ಮತ್ತು ಹಿಂದಿನ ಬೆಲೆಗಳ ವಿವರ.",
            "markets.source_tag": "ಅಧಿಕೃತ ಮೂಲ: ಕೃಷಿ ಮಾರಾಟ ವಾಹಿನಿ (ಕರ್ನಾಟಕ ಸರ್ಕಾರ)",
            "markets.search_placeholder": "ಬೆಳೆಗಳನ್ನು ಹುಡುಕಿ (ಉದಾ: ಮೆಕ್ಕೆಜೋಳ, ರಾಗಿ, ಟೊಮ್ಯಾಟೊ, ಹತ್ತಿ)...",
            "markets.all_commodities": "ಎಲ್ಲಾ ಬೆಳೆಗಳು",
            "markets.all_districts": "ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು",
            "markets.all_markets": "ಎಲ್ಲಾ ಮಾರುಕಟ್ಟೆಗಳು",
            "markets.filter_all": "ಬೆಲೆ ಫಿಲ್ಟರ್: ಎಲ್ಲಾ",
            "markets.filter_above_msp": "ಎಂಎಸ್‌ಪಿಗಿಂತ ಹೆಚ್ಚು (ಉತ್ತಮ ಬೆಲೆ)",
            "markets.filter_near_msp": "ಎಂಎಸ್‌ಪಿ ಸಮೀಪ (ಸಾಧಾರಣ)",
            "markets.filter_below_msp": "ಎಂಎಸ್‌ಪಿಗಿಂತ ಕಡಿಮೆ (ಎಚ್ಚರಿಕೆ)",
            "markets.reset_filters": "ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ",
            "markets.msp_banner_title": "೨೦೨೪-೨೫ ಮುಂಗಾರು ಮತ್ತು ಹಿಂಗಾರು ಎಂಎಸ್‌ಪಿ ದರಗಳು ಚಾಲ್ತಿಯಲ್ಲಿವೆ",
            "markets.msp_banner_sub": "ಸಿಎಸಿಪಿ ನಿಗದಿಪಡಿಸಿದ ಕೇಂದ್ರ ಸಚಿವ ಸಂಪುಟದ ಅಧಿಕೃತ ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆಗಳು.",
            "markets.th_commodity": "ಬೆಳೆ ಮತ್ತು ತಳಿ",
            "markets.th_market": "ಜಿಲ್ಲೆ ಮತ್ತು ಮಂಡಿ",
            "markets.th_arrivals": "ದಿನದ ಆವಕ (ಕ್ವಿಂ)",
            "markets.th_range": "ಕನಿಷ್ಠ - ಗರಿಷ್ಠ (₹/ಕ್ವಿಂ)",
            "markets.th_modal": "ಮಾದರಿ ಬೆಲೆ (₹/ಕ್ವಿಂ)",
            "markets.th_msp": "ಎಂಎಸ್‌ಪಿ ಹೋಲಿಕೆ",
            "markets.th_trend": "೨೪ ಗಂ. ಬದಲಾವಣೆ",
            "markets.th_history": "ಬೆಲೆ ಇತಿಹಾಸ",
            "guidance.section_title": "ಜಮೀನಿನ ಸ್ಥಳ ಮತ್ತು ಕೃಷಿ ವಿಶ್ಲೇಷಣೆ",
            "guidance.section_subtitle": "ಗೂಗಲ್ ಅರ್ಥ್ ಎಂಜಿನ್ ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಓಪನ್-ಮೆಟಿಯೊ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ.",
            "guidance.lbl_lat": "ಅಕ್ಷಾಂಶ (°N)",
            "guidance.lbl_lon": "ರೇಖಾಂಶ (°E)",
            "guidance.lbl_acres": "ಬೇಸಾಯದ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)",
            "guidance.lbl_district": "ಕರ್ನಾಟಕ ಜಿಲ್ಲೆ",
            "guidance.lbl_soil": "ಮಣ್ಣಿನ ಪ್ರಕಾರ",
            "guidance.soil_auto": "ಅರ್ಥ್ ಎಂಜಿನ್‌ನಿಂದ ಸ್ವಯಂಚಾಲಿತ ಪತ್ತೆ (ಶಿಫಾರಸು)",
            "guidance.lbl_irrigation": "ನೀರಾವರಿ ಲಭ್ಯತೆ",
            "guidance.irr_rainfed": "ಮಳೆಯಾಶ್ರಿತ (ಬೋರ್‌ವೆಲ್ ಇಲ್ಲ)",
            "guidance.irr_borewell": "ಬೋರ್‌ವೆಲ್ / ತೆರೆದ ಬಾವಿ",
            "guidance.irr_canal": "ಕಾಲುವೆ ನೀರಾವರಿ",
            "guidance.irr_drip": "ಹನಿ / ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ",
            "guidance.btn_save": "ಸ್ಥಳ ಉಳಿಸಿ ಮತ್ತು ವಿಶ್ಲೇಷಿಸಿ",
            "guidance.btn_detect": "ಲೈವ್ ಸ್ಥಳವನ್ನು ಪತ್ತೆ ಮಾಡಿ",
            "guidance.card_geo": "ಜಮೀನಿನ ಸ್ಥಳ ಮತ್ತು ಎತ್ತರ",
            "guidance.lbl_village": "ಗ್ರಾಮ / ಸ್ಥಳ",
            "guidance.lbl_elevation": "ಸಮುದ್ರ ಮಟ್ಟದಿಂದ ಎತ್ತರ",
            "guidance.badge_gps": "ದೃಢೀಕೃತ ಜಿಪಿಎಸ್",
            "guidance.card_soil": "ಅರ್ಥ್ ಎಂಜಿನ್ ೨೫೦ಮೀ ಮಣ್ಣಿನ ಪ್ರೊಫೈಲ್",
            "guidance.lbl_usda": "ಯುಎಸ್‌ಡಿಎ ಮಣ್ಣಿನ ರಚನೆ",
            "guidance.lbl_clay": "ಜೇಡಿ",
            "guidance.lbl_sand": "ಮರಳು",
            "guidance.lbl_silt": "ಗೋಡು",
            "guidance.lbl_ph": "ಮಣ್ಣಿನ ಪಿ.ಎಚ್",
            "guidance.lbl_soc": "ಸಾವಯವ ಇಂಗಾಲ",
            "guidance.lbl_temp": "ಮಣ್ಣಿನ ಉಷ್ಣಾಂಶ",
            "guidance.lbl_moist": "ಬೇರು ವಲಯದ ತೇವಾಂಶ",
            "guidance.lbl_advisory": "ಕಾರ್ಯಸಾಧ್ಯ ಸಲಹೆ",
            "guidance.card_climate": "ಹಿಂದಿನ ಮತ್ತು ಮುಂದಿನ ಹವಾಮಾನ ಉಷ್ಣಾಂಶ ಎಂಜಿನ್",
            "guidance.btn_forecast": "➡️ ಮುಂದಿನ ೭ ದಿನಗಳು (ಮುನ್ಸೂಚನೆ)",
            "guidance.btn_past": "⬅️ ಹಿಂದಿನ ೭ ದಿನಗಳು (ದಾಖಲಾದ ಹವಾಮಾನ)",
            "guidance.recs_title": "ವೈಜ್ಞಾನಿಕವಾಗಿ ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆಗಳು",
            "guidance.recs_subtitle": "ನಿಮ್ಮ ಜಿಲ್ಲೆ, ಮಣ್ಣಿನ ಗುಣಲಕ್ಷಣ, ನೀರಾವರಿ ಲಭ್ಯತೆ ಮತ್ತು ಪ್ರಸ್ತುತ ಹಂಗಾಮಿಗೆ ಅನುಗುಣವಾಗಿ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ.",
            "weather.section_title": "ಲೈವ್ ಹವಾಮಾನ ಮತ್ತು ಕೃಷಿ ಹವಾಮಾನ ಮಾಹಿತಿ",
            "weather.section_subtitle": "ಸ್ಥಳೀಯ ಹವಾಮಾನ ಪರಿಶೀಲನೆ, ೭ ದಿನಗಳ ಸಂಚಿತ ಮಳೆ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳು.",
            "weather.api_badge": "ಓಪನ್-ಮೆಟಿಯೊ ಹೈ ರೆಸಲ್ಯೂಶನ್ API",
            "weather.card_rain": "ಮಳೆ ಮತ್ತು ಮುಂಗಾರು",
            "weather.lbl_rain_7d": "೭ ದಿನಗಳ ಮಳೆ ಮುನ್ಸೂಚನೆ",
            "weather.card_temp": "ಉಷ್ಣಾಂಶದ ವ್ಯಾಪ್ತಿ",
            "weather.lbl_temp_win": "ದೈನಂದಿನ ಉಷ್ಣಾಂಶ",
            "weather.card_spray": "ಸಿಂಪರಣೆ ಮತ್ತು ಕೃಷಿ ಸಲಹೆ",
            "weather.lbl_wind": "ಗಾಳಿಯ ವೇಗ ಮತ್ತು ಸ್ಥಿತಿ",
            "weather.ask_ai_voice": "ಧ್ವನಿ ಸಹಾಯಕಕ್ಕೆ ಕೇಳಿ",
            "weather.lbl_temp_window": "ಇಂದಿನ ಉಷ್ಣಾಂಶ:",
            "weather.lbl_humidity": "ತೇವಾಂಶ",
            "weather.lbl_precip": "ಮಳೆಯ ವೇಗ",
            "weather.lbl_spray": "ಸಿಂಪರಣಾ ಸಮಯ",
            "weather.farming_impact": "ಕೃಷಿ ಪರಿಣಾಮ",
            "weather.rainfall_dashboard_title": "ಮಳೆ ಮತ್ತು ಮುಂಗಾರು ದೃಶ್ಯಾವಳಿ",
            "weather.rainfall_dashboard_subtitle": "೭ ದಿನಗಳ ಸಂಚಿತ ಮಳೆ ಮುನ್ಸೂಚನೆ, ದೈನಂದಿನ ಮಳೆಯ ಸಂಭವನೀಯತೆ ಮತ್ತು ಚರಂಡಿ ಸಲಹೆಗಳು.",
            "weather.rain_intensity_scale": "ಮಳೆಯ ತೀವ್ರತೆ ಮಾಪಕ:",
            "weather.rainfall_barchart_title": "ದೈನಂದಿನ ನಿರೀಕ್ಷಿತ ಮಳೆ ಮತ್ತು ಸಂಭವನೀಯತೆ",
            "weather.monsoon_advisory_head": "ಚರಂಡಿ ಮತ್ತು ಮುಂಗಾರು ಕ್ರಮ:",
            "weather.forecast_section_title": "೭ ದಿನಗಳ ಚಿತ್ರಾತ್ಮಕ ಕೃಷಿ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ",
            "weather.forecast_section_subtitle": "ಚಿತ್ರಾತ್ಮಕ ಚಿಹ್ನೆಗಳು, ದೈನಂದಿನ ಉಷ್ಣಾಂಶ ವ್ಯಾಪ್ತಿ ಮತ್ತು ಮಳೆಯ ಸಂಭವನೀಯತೆ ಹೊಂದಿರುವ ದೈನಂದಿನ ಕಾರ್ಡ್‌ಗಳು.",
            "weather.temp_range_title": "ದೈನಂದಿನ ಉಷ್ಣಾಂಶ ವ್ಯಾಪ್ತಿ ಹೋಲಿಕೆ",
            "weather.temp_range_subtitle": "ಎಲ್ಲಾ ೭ ದಿನಗಳ ದೈನಂದಿನ ಉಷ್ಣಾಂಶ ವ್ಯಾಪ್ತಿಯನ್ನು ಒಂದೇ ಅಳತೆಗೋಲಿನಲ್ಲಿ ಸುಲಭವಾಗಿ ಹೋಲಿಸಿ.",
            "weather.advisories_title": "ಚಿತ್ರಾತ್ಮಕ ಕೃಷಿ ಹವಾಮಾನ ಸಲಹೆಗಳು",
            "weather.advisories_subtitle": "ಲೈವ್ ವಾತಾವರಣ ಮತ್ತು ಮಣ್ಣಿನ ಮಾಪನಗಳ ಆಧಾರದ ಮೇಲೆ ಸ್ಪಷ್ಟ ಕೃಷಿ ಶಿಫಾರಸುಗಳು.",
            "weather.card_soil": "ಬೇರು ವಲಯದ ಮಣ್ಣಿನ ತೇವಾಂಶ",
            "weather.action_plan_title": "ಕೃಷಿ ಹವಾಮಾನ ಕ್ರಿಯಾ ಯೋಜನೆ",
            "weather.action_plan_subtitle": "ಮುಂದಿನ ೭ ದಿನಗಳ ಹವಾಮಾನಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಶಿಫಾರಸು ಮಾಡಲಾದ ಹೊಲದ ಕೆಲಸಗಳು.",
            "chatbot.section_title": "೧-ಟು-೧ ದ್ವಿಭಾಷಾ ಸಂವಾದಾತ್ಮಕ ಕೃಷಿ ಧ್ವನಿ ಸಹಾಯಕ",
            "chatbot.section_subtitle": "ಕೃಷಾಂಕುರ AI ಜೊತೆ ನೇರವಾಗಿ ಮಾತನಾಡಿ. ಸರ್ವಂ AI ಮಾನವ ಧ್ವನಿಯಲ್ಲಿ ನೈಸರ್ಗಿಕ ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ತಕ್ಷಣ ಉತ್ತರ ಪಡೆಯಿರಿ.",
            "chatbot.lbl_speaker": "ಧ್ವನಿ ಸ್ಪೀಕರ್:",
            "chatbot.lbl_voice_lang": "ಧ್ವನಿ ಭಾಷೆ:",
            "chatbot.lbl_pace": "ವೇಗ:",
            "chatbot.btn_clear": "ಸಂಭಾಷಣೆ ಅಳಿಸಿ",
            "chatbot.mic_ready": "ಮಾತನಾಡಲು ಒತ್ತಿಹಿಡಿಯಿರಿ / ಟ್ಯಾಪ್ ಮಾಡಿ",
            "chatbot.mic_listening": "ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇವೆ... ಕಳುಹಿಸಲು ಬಿಡಿ",
            "chatbot.mic_processing": "ಧ್ವನಿ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ...",
            "chatbot.input_placeholder": "ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಯನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...",
            "chatbot.btn_send": "ಕಳುಹಿಸಿ",
            "schemes.section_title": "ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ ರಾಜ್ಯ ಕೃಷಿ ಯೋಜನೆಗಳು",
            "schemes.section_subtitle": "ನಿಮ್ಮ ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣಕ್ಕೆ ತಕ್ಕಂತೆ ಸಬ್ಸಿಡಿಗಳು, ಪಿಎಂ-ಕಿಸಾನ್, ಬೆಳೆ ವಿಮೆ ಮತ್ತು ಯಂತ್ರೋಪಕರಣ ಅನುದಾನಗಳು.",
            "schemes.tab_all": "ಎಲ್ಲಾ ಯೋಜನೆಗಳು",
            "schemes.tab_subsidies": "ಸಬ್ಸಿಡಿ ಮತ್ತು ಪರಿಕರಗಳು",
            "schemes.tab_insurance": "ಬೆಳೆ ವಿಮೆ",
            "schemes.tab_machinery": "ಕೃಷಿ ಯಂತ್ರೋಪಕರಣ",
            "schemes.tab_solar": "ಸೌರ ಮತ್ತು ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ",
            "schemes.tab_credit": "ಸಾಲ ಮತ್ತು ನೇರ ನೆರವು",
            "schemes.lbl_benefit": "ಪ್ರಯೋಜನ",
            "schemes.lbl_eligibility": "ಅರ್ಹತೆ",
            "schemes.lbl_documents": "ಅಗತ್ಯ ದಾಖಲೆಗಳು",
            "schemes.btn_apply": "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ↗",
            "schemes.ask_ai_btn": "ಧ್ವನಿ ಸಹಾಯಕಕ್ಕೆ ಕೇಳಿ",
            "market.section_title": "ರೈತರಿಂದ ರೈತರಿಗೆ ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಯಂತ್ರೋಪಕರಣ ಬಾಡಿಗೆ ಕೇಂದ್ರ",
            "market.section_subtitle": "ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ರೈತರ ನಡುವೆ ನೇರ ವ್ಯಾಪಾರ. ಟ್ರ್ಯಾಕ್ಟರ್ ಬಾಡಿಗೆ, ಪ್ರಮಾಣೀಕೃತ ಬೀಜ ಖರೀದಿ ಮತ್ತು ಬೆಳೆ ಮಾರಾಟ.",
            "market.tab_all": "ಎಲ್ಲಾ ಪ್ರಕಟಣೆಗಳು",
            "market.tab_rent": "ಬಾಡಿಗೆ ಉಪಕರಣಗಳು",
            "market.tab_seeds": "ಬೀಜ ಮತ್ತು ಪರಿಕರಗಳು",
            "market.tab_produce": "ಕೃಷಿ ಉತ್ಪನ್ನಗಳು",
            "market.btn_post": "ಹೊಸ ಪ್ರಕಟಣೆ ನೀಡಿ",
            "market.btn_contact": "ಮಾರಾಟಗಾರರನ್ನು ಸಂಪರ್ಕಿಸಿ",
            "profile.title": "ರೈತರ ಕೃಷಿ ವಿವರ",
            "profile.subtitle": "ವೈಯಕ್ತಿಕ ಕೃಷಿ ಸಲಹೆಗಾಗಿ ಸ್ಥಳೀಯವಾಗಿ ಸುರಕ್ಷಿತವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ.",
            "profile.lbl_name": "ರೈತರ ಹೆಸರು",
            "profile.lbl_phone": "ನೋಂದಾಯಿತ ದೂರವಾಣಿ",
            "profile.lbl_location": "ಜಮೀನಿನ ಸ್ಥಳ",
            "profile.lbl_acres": "ಬೇಸಾಯದ ವಿಸ್ತೀರ್ಣ",
            "profile.lbl_irrigation": "ನೀರಾವರಿ ಮೂಲ",
            "profile.btn_close": "ಮುಚ್ಚಿ",
            "profile.btn_save": "ಉಳಿಸಿ",
            "footer.about_title": "ಕೃಷಾಂಕುರ AI ಬಗ್ಗೆ",
            "footer.about_desc": "ಭಾರತೀಯ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರಿಗಾಗಿ ವಿಜ್ಞಾನ ಆಧಾರಿತ ಡಿಜಿಟಲ್ ಕೃಷಿ ವೇದಿಕೆ. ಗೂಗಲ್ ಅರ್ಥ್ ಎಂಜಿನ್ ಮಣ್ಣಿನ ವರ್ಗೀಕರಣ, ಓಪನ್-ಮೆಟಿಯೊ ಹವಾಮಾನ, ಸರ್ವಂ AI ದ್ವಿಭಾಷಾ ಧ್ವನಿ ಮತ್ತು ಅಧಿಕೃತ ಐಸಿಎಆರ್ ಕೃಷಿ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಒಳಗೊಂಡಿದೆ.",
            "footer.nav_title": "ವೇದಿಕೆಯ ವಿಭಾಗಗಳು",
            "footer.helplines_title": "ಸರ್ಕಾರಿ ಕೃಷಿ ಸಹಾಯವಾಣಿಗಳು",
            "footer.kcc": "ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ (ಉಚಿತ): 1551",
            "footer.rsk": "ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ: 1800-425-3553",
            "footer.pmfby": "ಪಿಎಂಎಫ್‌ಬಿವೈ ಬೆಳೆ ವಿಮೆ: 1800-180-1551",
            "footer.kisan_credit": "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (ಕೆಸಿಸಿ) ನೆರವು",
            "footer.privacy": "🔒 ಗೌಪ್ಯತೆ ರಕ್ಷಿತ",
            "footer.built_for": "🌾 ಭಾರತೀಯ ರೈತರಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ",
            "footer.stack": "⚡ ಹೆಚ್ಚಿನ ಕಾರ್ಯಕ್ಷಮತೆಯ ಜಾಲತಾಣ"
        }
    };

    // 2. Comprehensive Bidirectional Text-Node Phrase Dictionary
    // Exact mapping between English and authentic Kannada phrases
    const PHRASE_PAIRS = [
        // Navigation & Brand
        ["Krishankura AI", "ಕೃಷಾಂಕುರ AI"],
        ["Krishankura", "ಕೃಷಾಂಕುರ"],
        ["Precision Agritech", "ನಿಖರ ಕೃಷಿ"],
        ["Krishankura Voice AI", "ಕೃಷಾಂಕುರ ಧ್ವನಿ AI"],
        ["🌱 Krishankura AI • ಕೃಷಾಂಕುರ", "🌱 ಕೃಷಾಂಕುರ AI • ಕೃಷಾಂಕುರ"],
        ["KrishiMitra AI", "ಕೃಷಾಂಕುರ AI"],
        ["KrishiMitra", "ಕೃಷಾಂಕುರ"],
        ["KrishiMitra Voice AI", "ಕೃಷಾಂಕುರ ಧ್ವನಿ AI"],
        ["Agricultural Intelligence & Bilingual Farmer Platform", "ನಿಖರ ಕೃಷಿ"],
        ["Bilingual Agronomy Platform", "ನಿಖರ ಕೃಷಿ"],
        ["🏠 Home", "🏠 ಮುಖಪುಟ"],
        ["📊 Market Prices", "📊 ಮಾರುಕಟ್ಟೆ ಧಾರಣೆಗಳು"],
        ["🌾 Crop Guidance", "🌾 ಬೆಳೆ ಮಾರ್ಗದರ್ಶನ"],
        ["🌦️ Weather & Climate", "🌦️ ಹವಾಮಾನ ಮತ್ತು ಹವಾಗುಣ"],
        ["Weather & Climate", "ಹವಾಮಾನ ಮತ್ತು ಹವಾಗುಣ"],
        ["🌦️ Weather", "🌦️ ಹವಾಮಾನ"],
        ["🏛️ Schemes", "🏛️ ಯೋಜನೆಗಳು"],
        ["🎙️ AI Voice", "🎙️ ಕೃಷಿ ಧ್ವನಿ"],
        ["🎙️ AI Voice • ಮಾತನಾಡಿ", "🎙️ ಕೃಷಿ ಧ್ವನಿ • ಮಾತನಾಡಿ"],
        ["Sarvam AI • ದ್ವಿಭಾಷಾ ಧ್ವನಿ", "ಸರ್ವಂ AI • ದ್ವಿಭಾಷಾ ಧ್ವನಿ"],
        ["🎙️ Tap mic to speak in Kannada or English • Real Sarvam AI", "🎙️ ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿರಿ • ಸರ್ವಂ AI"],
        ["Farmer Profile", "ರೈತರ ವಿವರ"],
        ["🔐 Sign In", "🔐 ಲಾಗಿನ್"],
        ["Sign In", "ಲಾಗಿನ್"],
        ["Get Started", "ಪ್ರಾರಂಭಿಸಿ"],
        ["🚀 Get Started", "🚀 ಪ್ರಾರಂಭಿಸಿ"],
        ["🚀 Get Started • ಪ್ರಾರಂಭಿಸಿ", "🚀 ಪ್ರಾರಂಭಿಸಿ"],
        ["Sign Out", "ಲಾಗ್‌ಔಟ್"],
        ["Sign Out (ಲಾಗ್‌ಔಟ್)", "ಲಾಗ್‌ಔಟ್"],
        ["🚪 Sign Out (ಲಾಗ್‌ಔಟ್)", "🚪 ಲಾಗ್‌ಔಟ್"],
        ["Continue with Google", "ಗೂಗಲ್ ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ"],
        ["Welcome to Krishankura", "ಕೃಷಾಂಕುರಗೆ ಸ್ವಾಗತ"],
        ["Choose your preferred sign-in method to continue", "ಮುಂದುವರಿಯಲು ನಿಮ್ಮ ಲಾಗಿನ್ ವಿಧಾನವನ್ನು ಆಯ್ಕೆಮಾಡಿ"],
        ["Only Google email accounts. Fast, official, and secure sign-in.", "ಗೂಗಲ್ ಇಮೇಲ್ ಖಾತೆಗಳು ಮಾತ್ರ. ವೇಗವಾದ, ಅಧಿಕೃತ ಮತ್ತು ಸುರಕ್ಷಿತ ಲಾಗಿನ್."],
        ["or sign in with email", "ಅಥವಾ ಇಮೇಲ್ ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿ"],
        ["Sign In (ಲಾಗಿನ್)", "ಲಾಗಿನ್"],
        ["Create Account (ಖಾತೆ ರಚಿಸಿ)", "ಖಾತೆ ರಚಿಸಿ"],
        ["Google or Personal Email", "ಗೂಗಲ್ ಅಥವಾ ವೈಯಕ್ತಿಕ ಇಮೇಲ್"],
        ["Google Email Address", "ಗೂಗಲ್ ಇಮೇಲ್ ವಿಳಾಸ"],
        ["Farmer / Farm Owner Full Name", "ರೈತ / ಜಮೀನಿನ ಮಾಲೀಕರ ಪೂರ್ಣ ಹೆಸರು"],
        ["Create Password", "ಪಾಸ್‌ವರ್ಡ್ ರಚಿಸಿ"],
        ["Confirm Password", "ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ"],
        ["Remember me", "ನನ್ನನ್ನು ನೆನಪಿಡಿ"],
        ["Forgot password?", "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?"],
        ["Sign In to Krishankura ➔", "ಕೃಷಾಂಕುರ ಲಾಗಿನ್ ➔"],
        ["Create Krishankura Account ➔", "ಕೃಷಾಂಕುರ ಖಾತೆ ರಚಿಸಿ ➔"],
        ["🚀 Go to Farmer Dashboard", "🚀 ರೈತರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ"],
        ["Go to Farmer Dashboard", "ರೈತರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ"],
        ["Your Farm Profile is Active", "ನಿಮ್ಮ ರೈತರ ವಿವರ ಸಕ್ರಿಯವಾಗಿದೆ"],
        ["Google Account • ಅಧಿಕೃತ", "ಗೂಗಲ್ ಖಾತೆ • ಅಧಿಕೃತ"],
        ["🌱 Season: Kharif", "🌱 ಹಂಗಾಮು: ಮುಂಗಾರು"],
        ["🌱 Season: Rabi", "🌱 ಹಂಗಾಮು: ಹಿಂಗಾರು"],
        ["🌱 Season: Zaid", "🌱 ಹಂಗಾಮು: ಬೇಸಿಗೆ"],
        ["Season: Kharif", "ಹಂಗಾಮು: ಮುಂಗಾರು"],
        ["Season: Rabi", "ಹಂಗಾಮು: ಹಿಂಗಾರು"],
        ["Season: Zaid", "ಹಂಗಾಮು: ಬೇಸಿಗೆ"],

        // Hero Section
        ["Empowering Indian Farmers with Verified Agricultural Science", "ವೈಜ್ಞಾನಿಕ ಕೃಷಿ ಮಾಹಿತಿಯೊಂದಿಗೆ ಭಾರತೀಯ ರೈತರ ಸಬಲೀಕರಣ"],
        ["Better Farming. Better Markets. Better Tomorrow.", "ಉತ್ತಮ ಕೃಷಿ. ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ. ಉಜ್ವಲ ಭವಿಷ್ಯ."],
        ["Krishankura AI combines ICAR scientific packages, live APMC mandi prices from Krishi Marata Vahini, Google Earth Engine digital soil mapping, and native bilingual voice assistance for small and marginal farmers.", "ಕೃಷಾಂಕುರ AI ಕೃಷಿ ಮಾರಾಟ ವಾಹಿನಿಯ ಲೈವ್ ಎಪಿಎಂಸಿ ದರಗಳು, ಗೂಗಲ್ ಅರ್ಥ್ ಎಂಜಿನ್ ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ, ಐಸಿಎಆರ್ ಕೃಷಿ ಮಾರ್ಗಸೂಚಿ ಮತ್ತು ಕನ್ನಡ ಧ್ವನಿ ಸಹಾಯಕವನ್ನು ರೈತರಿಗೆ ಒದಗಿಸುತ್ತದೆ."],
        ["KrishiMitra AI combines ICAR scientific packages, live APMC mandi prices from Krishi Marata Vahini, Google Earth Engine digital soil mapping, and native bilingual voice assistance for small and marginal farmers.", "ಕೃಷಾಂಕುರ AI ಕೃಷಿ ಮಾರಾಟ ವಾಹಿನಿಯ ಲೈವ್ ಎಪಿಎಂಸಿ ದರಗಳು, ಗೂಗಲ್ ಅರ್ಥ್ ಎಂಜಿನ್ ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ, ಐಸಿಎಆರ್ ಕೃಷಿ ಮಾರ್ಗಸೂಚಿ ಮತ್ತು ಕನ್ನಡ ಧ್ವನಿ ಸಹಾಯಕವನ್ನು ರೈತರಿಗೆ ಒದಗಿಸುತ್ತದೆ."],
        ["2024-25 MSP Benchmarks", "೨೦೨೪-೨೫ ಎಂಎಸ್‌ಪಿ ದರಗಳು"],
        ["Soil & Climate Analytics", "ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ವಿಶ್ಲೇಷಣೆ"],
        ["Sarvam AI Kannada & English Voice", "ಸರ್ವಂ AI ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಧ್ವನಿ"],
        ["Google Earth Engine Soil Texture", "ಗೂಗಲ್ ಅರ್ಥ್ ಎಂಜಿನ್ ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ"],
        ["Central & Karnataka Schemes Database", "ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು"],

        // Quick Access Cards
        ["Essential Farming Services", "ಪ್ರಮುಖ ಕೃಷಿ ಸೇವೆಗಳು"],
        ["Direct access to verified agricultural intelligence, prices, and support tools.", "ಅಧಿಕೃತ ಕೃಷಿ ಮಾಹಿತಿ, ಮಾರುಕಟ್ಟೆ ದರಗಳು ಮತ್ತು ನೆರವಿನ ನೇರ ಪ್ರವೇಶ."],
        ["Market Prices", "ಮಾರುಕಟ್ಟೆ ಧಾರಣೆಗಳು"],
        ["Compare APMC mandi rates, MSP benchmarks, and transport costs.", "ಎಪಿಎಂಸಿ ಮಂಡಿ ದರಗಳು, ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ ಮತ್ತು ಸಾಗಣೆ ವೆಚ್ಚಗಳ ಪರಿಶೀಲನೆ."],
        ["View Mandi Rates →", "ಮಂಡಿ ದರಗಳನ್ನು ವೀಕ್ಷಿಸಿ →"],
        ["Crop Guidance", "ಬೆಳೆ ಮಾರ್ಗದರ್ಶನ"],
        ["Location-specific recommendations, soil analysis, and agronomic guidance.", "ನಿಮ್ಮ ಜಮೀನಿಗೆ ಸೂಕ್ತ ಬೆಳೆಗಳು, ಮಣ್ಣಿನ ಮಾಹಿತಿ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳು."],
        ["Explore Guidance →", "ಮಾರ್ಗದರ್ಶನ ನೋಡಿ →"],
        ["Disease Assistance", "ಬೆಳೆ ರೋಗ ಸಲಹೆ"],
        ["Bilingual voice diagnosis with photorealistic visual aids.", "ಚಿತ್ರಗಳೊಂದಿಗೆ ಬೆಳೆ ರೋಗ ಪತ್ತೆ ಮತ್ತು ಧ್ವನಿ ಪರಿಹಾರ."],
        ["Diagnose Crops →", "ರೋಗ ತಪಾಸಣೆ →"],
        ["Weather Updates", "ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ"],
        ["Weather & Climate", "ಹವಾಮಾನ ಮತ್ತು ಹವಾಗುಣ"],
        ["Live Open-Meteo forecasts, 7-day rainfall, and monsoon advisory.", "ಮುಂದಿನ ೭ ದಿನಗಳ ಮಳೆ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಕೃಷಿ ಹವಾಮಾನ ಸಲಹೆಗಳು."],
        ["Check Forecast →", "ಹವಾಮಾನ ಪರಿಶೀಲಿಸಿ →"],
        ["Government Schemes", "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು"],
        ["State and central subsidies, PM-Kisan, and crop insurance.", "ಕರ್ನಾಟಕ ಮತ್ತು ಕೇಂದ್ರ ಸರ್ಕಾರದ ಸಬ್ಸಿಡಿಗಳು ಮತ್ತು ಬೆಳೆ ವಿಮೆ."],
        ["Find Schemes →", "ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ →"],

        // Market Prices Section
        ["APMC Mandi Market Prices & Krishi Marata Vahini Intelligence", "ಎಪಿಎಂಸಿ ಮಂಡಿ ಧಾರಣೆಗಳು ಮತ್ತು ಕೃಷಿ ಮಾರಾಟ ವಾಹಿನಿ ಮಾಹಿತಿ"],
        ["Official real-time mandi rates from Karnataka Department of Agricultural Marketing (Krishi Marata Vahini), 2024-25 MSP benchmarks, and 7-day/1-month historical trends.", "ಕರ್ನಾಟಕ ಕೃಷಿ ಮಾರಾಟ ಇಲಾಖೆಯ ಅಧಿಕೃತ ಮಂಡಿ ದರಗಳು, ಎಂಎಸ್‌ಪಿ ಮತ್ತು ಹಿಂದಿನ ಬೆಲೆಗಳ ವಿವರ."],
        ["Official Source: Krishi Marata Vahini (Govt of Karnataka)", "ಅಧಿಕೃತ ಮೂಲ: ಕೃಷಿ ಮಾರಾಟ ವಾಹಿನಿ (ಕರ್ನಾಟಕ ಸರ್ಕಾರ)"],
        ["Search commodities (e.g. Maize, Ragi, Tomato, Cotton)...", "ಬೆಳೆಗಳನ್ನು ಹುಡುಕಿ (ಉದಾ: ಮೆಕ್ಕೆಜೋಳ, ರಾಗಿ, ಟೊಮ್ಯಾಟೊ, ಹತ್ತಿ)..."],
        ["All Commodities", "ಎಲ್ಲಾ ಬೆಳೆಗಳು"],
        ["All Districts", "ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು"],
        ["All Markets", "ಎಲ್ಲಾ ಮಾರುಕಟ್ಟೆಗಳು"],
        ["Price Filter: All", "ಬೆಲೆ ಫಿಲ್ಟರ್: ಎಲ್ಲಾ"],
        ["Above MSP (Good Price)", "ಎಂಎಸ್‌ಪಿಗಿಂತ ಹೆಚ್ಚು (ಉತ್ತಮ ಬೆಲೆ)"],
        ["Near MSP (Fair)", "ಎಂಎಸ್‌ಪಿ ಸಮೀಪ (ಸಾಧಾರಣ)"],
        ["Below MSP (Distress Alert)", "ಎಂಎಸ್‌ಪಿಗಿಂತ ಕಡಿಮೆ (ಎಚ್ಚರಿಕೆ)"],
        ["Reset Filters", "ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ"],
        ["2024-25 Kharif & Rabi MSP Benchmarks Active", "೨೦೨೪-೨೫ ಮುಂಗಾರು ಮತ್ತು ಹಿಂಗಾರು ಎಂಎಸ್‌ಪಿ ದರಗಳು ಚಾಲ್ತಿಯಲ್ಲಿವೆ"],
        ["Official Union Cabinet Minimum Support Prices (MSP) set by CACP.", "ಸಿಎಸಿಪಿ ನಿಗದಿಪಡಿಸಿದ ಕೇಂದ್ರ ಸಚಿವ ಸಂಪುಟದ ಅಧಿಕೃತ ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆಗಳು."],
        ["Commodity & Variety", "ಬೆಳೆ ಮತ್ತು ತಳಿ"],
        ["District & Mandi Yard", "ಜಿಲ್ಲೆ ಮತ್ತು ಮಂಡಿ"],
        ["Arrivals (Qtl)", "ದಿನದ ಆವಕ (ಕ್ವಿಂ)"],
        ["Min - Max (₹/Qtl)", "ಕನಿಷ್ಠ - ಗರಿಷ್ಠ (₹/ಕ್ವಿಂ)"],
        ["Modal Price (₹/Qtl)", "ಮಾದರಿ ಬೆಲೆ (₹/ಕ್ವಿಂ)"],
        ["MSP Comparison", "ಎಂಎಸ್‌ಪಿ ಹೋಲಿಕೆ"],
        ["24h Trend", "೨೪ ಗಂ. ಬದಲಾವಣೆ"],
        ["Price History", "ಬೆಲೆ ಇತಿಹಾಸ"],
        ["📈 Chart", "📈 ಚಾರ್ಟ್"],
        ["Active Trading", "ವಹಿವಾಟು ನಡೆಯುತ್ತಿದೆ"],
        ["₹ / Quintal", "₹ / ಕ್ವಿಂಟಾಲ್"],
        ["₹/Qtl", "₹/ಕ್ವಿಂ"],
        ["Above MSP", "ಎಂಎಸ್‌ಪಿಗಿಂತ ಹೆಚ್ಚು"],
        ["Near MSP", "ಎಂಎಸ್‌ಪಿ ಸಮೀಪ"],
        ["Below MSP", "ಎಂಎಸ್‌ಪಿಗಿಂತ ಕಡಿಮೆ"],

        // Price History Modal
        ["Historical Price Trends & Analysis", "ಹಿಂದಿನ ಬೆಲೆಗಳ ಪ್ರವೃತ್ತಿ ಮತ್ತು ವಿಶ್ಲೇಷಣೆ"],
        ["Past 7 Days", "ಕಳೆದ ೭ ದಿನಗಳು"],
        ["Past 1 Month", "ಕಳೆದ ೧ ತಿಂಗಳು"],
        ["Present Day", "ಇಂದಿನ ದಿನ"],
        ["Highest Price", "ಗರಿಷ್ಠ ಬೆಲೆ"],
        ["Lowest Price", "ಕನಿಷ್ಠ ಬೆಲೆ"],
        ["Average Price", "ಸರಾಸರಿ ಬೆಲೆ"],
        ["MSP Benchmark", "ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ"],
        ["AI Mandi Advisory", "ಕೃಷಿ ಮಾರಾಟ AI ಸಲಹೆ"],

        // Guidance & Soil/Climate Section
        ["Farm Geolocation & Agronomic Intelligence", "ಜಮೀನಿನ ಸ್ಥಳ ಮತ್ತು ಕೃಷಿ ವಿಶ್ಲೇಷಣೆ"],
        ["Accurate satellite soil classification via Google Earth Engine / SoilGrids 250m and meteorological analytics via Open-Meteo.", "ಗೂಗಲ್ ಅರ್ಥ್ ಎಂಜಿನ್ ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಓಪನ್-ಮೆಟಿಯೊ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ."],
        ["Latitude (°N)", "ಅಕ್ಷಾಂಶ (°N)"],
        ["Longitude (°E)", "ರೇಖಾಂಶ (°E)"],
        ["Cultivable Area (Acres)", "ಬೇಸಾಯದ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)"],
        ["Karnataka District", "ಕರ್ನಾಟಕ ಜಿಲ್ಲೆ"],
        ["Soil Type", "ಮಣ್ಣಿನ ಪ್ರಕಾರ"],
        ["Auto-detect from Earth Engine (Recommended)", "ಅರ್ಥ್ ಎಂಜಿನ್‌ನಿಂದ ಸ್ವಯಂಚಾಲಿತ ಪತ್ತೆ (ಶಿಫಾರಸು)"],
        ["Red Sandy Loam", "ಕೆಂಪು ಮರಳು ಗೋಡು ಮಣ್ಣು"],
        ["Red Clay Loam", "ಕೆಂಪು ಜೇಡಿ ಗೋಡು ಮಣ್ಣು"],
        ["Black Cotton (Vertisol)", "ಕಪ್ಪು ಹತ್ತಿ ಮಣ್ಣು (ಕರಿ ಮಣ್ಣು)"],
        ["Sandy Clay Loam", "ಮರಳು ಜೇಡಿ ಗೋಡು ಮಣ್ಣು"],
        ["Alluvial / Coastal Sand", "ಮೆಕ್ಕಲು / ಕರಾವಳಿ ಮರಳು ಮಣ್ಣು"],
        ["Laterite Soil", "ಲ್ಯಾಟರೈಟ್ / ಮುರಡು ಮಣ್ಣು"],
        ["Irrigation Availability", "ನೀರಾವರಿ ಲಭ್ಯತೆ"],
        ["Rainfed (No Borewell)", "ಮಳೆಯಾಶ್ರಿತ (ಬೋರ್‌ವೆಲ್ ಇಲ್ಲ)"],
        ["Borewell / Open Well", "ಬೋರ್‌ವೆಲ್ / ತೆರೆದ ಬಾವಿ"],
        ["Canal Irrigation", "ಕಾಲುವೆ ನೀರಾವರಿ"],
        ["Drip / Micro-Irrigation", "ಹನಿ / ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ"],
        ["Save & Analyze Farm Location", "ಸ್ಥಳ ಉಳಿಸಿ ಮತ್ತು ವಿಶ್ಲೇಷಿಸಿ"],
        ["Detect Live Location", "ಲೈವ್ ಸ್ಥಳವನ್ನು ಪತ್ತೆ ಮಾಡಿ"],
        ["Farm Geolocation & Elevation", "ಜಮೀನಿನ ಸ್ಥಳ ಮತ್ತು ಎತ್ತರ"],
        ["Village / Location", "ಗ್ರಾಮ / ಸ್ಥಳ"],
        ["District", "ಜಿಲ್ಲೆ"],
        ["State", "ರಾಜ್ಯ"],
        ["Elevation", "ಸಮುದ್ರ ಮಟ್ಟದಿಂದ ಎತ್ತರ"],
        ["Verified GPS", "ದೃಢೀಕೃತ ಜಿಪಿಎಸ್"],
        ["Earth Engine 250m Soil Profile", "ಅರ್ಥ್ ಎಂಜಿನ್ ೨೫೦ಮೀ ಮಣ್ಣಿನ ಪ್ರೊಫೈಲ್"],
        ["USDA Soil Texture", "ಯುಎಸ್‌ಡಿಎ ಮಣ್ಣಿನ ರಚನೆ"],
        ["Clay", "ಜೇಡಿ"],
        ["Sand", "ಮರಳು"],
        ["Silt", "ಗೋಡು"],
        ["Soil pH", "ಮಣ್ಣಿನ ಪಿ.ಎಚ್"],
        ["Organic Carbon", "ಸಾವಯವ ಇಂಗಾಲ"],
        ["Surface Soil Temp", "ಮಣ್ಣಿನ ಉಷ್ಣಾಂಶ"],
        ["Root Zone Moisture", "ಬೇರು ವಲಯದ ತೇವಾಂಶ"],
        ["Actionable Advisory", "ಕಾರ್ಯಸಾಧ್ಯ ಸಲಹೆ"],
        ["Past & Future Climate Temperature Engine", "ಹಿಂದಿನ ಮತ್ತು ಮುಂದಿನ ಹವಾಮಾನ ಉಷ್ಣಾಂಶ ಎಂಜಿನ್"],
        ["Live Open-Meteo Data", "ಲೈವ್ ಓಪನ್-ಮೆಟಿಯೊ ಮಾಹಿತಿ"],
        ["➡️ Next 7 Days (Forecast)", "➡️ ಮುಂದಿನ ೭ ದಿನಗಳು (ಮುನ್ಸೂಚನೆ)"],
        ["⬅️ Past 7 Days (Observed)", "⬅️ ಹಿಂದಿನ ೭ ದಿನಗಳು (ದಾಖಲಾದ ಹವಾಮಾನ)"],
        ["Current Weather", "ಪ್ರಸ್ತುತ ಹವಾಮಾನ"],
        ["Min Temp", "ಕನಿಷ್ಠ ಉಷ್ಣಾಂಶ"],
        ["Max Temp", "ಗರಿಷ್ಠ ಉಷ್ಣಾಂಶ"],
        ["Rain", "ಮಳೆ"],
        ["Rain Probability", "ಮಳೆಯ ಸಂಭವನೀಯತೆ"],
        ["Enter coordinates or click \"Save & Analyze Farm Location\"", "ಸ್ಥಳ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ ಅಥವಾ \"ಸ್ಥಳ ಉಳಿಸಿ ಮತ್ತು ವಿಶ್ಲೇಷಿಸಿ\" ಕ್ಲಿಕ್ ಮಾಡಿ"],
        ["Scientifically Tailored Crop Recommendations", "ವೈಜ್ಞಾನಿಕವಾಗಿ ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆಗಳು"],
        ["Ranked based on your specific district, detected soil texture, available irrigation, and current agro-climatic season.", "ನಿಮ್ಮ ಜಿಲ್ಲೆ, ಮಣ್ಣಿನ ಗುಣಲಕ್ಷಣ, ನೀರಾವರಿ ಲಭ್ಯತೆ ಮತ್ತು ಪ್ರಸ್ತುತ ಹಂಗಾಮಿಗೆ ಅನುಗುಣವಾಗಿ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ."],
        ["Suitability Score", "ಸೂಕ್ತತೆಯ ಅಂಕ"],
        ["Expected Yield", "ನಿರೀಕ್ಷಿತ ಇಳುವರಿ"],
        ["Water Need", "ನೀರಿನ ಅಗತ್ಯತೆ"],
        ["Growing Season", "ಬೆಳೆಯುವ ಹಂಗಾಮು"],
        ["Key Agronomic Practice", "ಪ್ರಮುಖ ಕೃಷಿ ಪದ್ಧತಿ"],
        ["Target Nutrition (NPK)", "ಶಿಫಾರಸು ರಸಗೊಬ್ಬರ (NPK)"],
        ["Harvest & Mandi Timing", "ಕೊಯ್ಲು ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಸಮಯ"],

        // Weather Section
        ["Live Weather & Agro-Meteorological Intelligence", "ಲೈವ್ ಹವಾಮಾನ ಮತ್ತು ಕೃಷಿ ಹವಾಮಾನ ಮಾಹಿತಿ"],
        ["Hyperlocal weather monitoring, 7-day cumulative rainfall projections, and agricultural field advisories.", "ಸ್ಥಳೀಯ ಹವಾಮಾನ ಪರಿಶೀಲನೆ, ೭ ದಿನಗಳ ಸಂಚಿತ ಮಳೆ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳು."],
        ["Open-Meteo High Resolution API", "ಓಪನ್-ಮೆಟಿಯೊ ಹೈ ರೆಸಲ್ಯೂಶನ್ API"],
        ["🌧️ Precipitation & Monsoon", "🌧️ ಮಳೆ ಮತ್ತು ಮುಂಗಾರು"],
        ["Precipitation & Monsoon", "ಮಳೆ ಮತ್ತು ಮುಂಗಾರು"],
        ["Rain ಮತ್ತು ಮುಂಗಾರು", "ಮಳೆ ಮತ್ತು ಮುಂಗಾರು"],
        ["7-Day Rainfall Forecast", "೭ ದಿನಗಳ ಮಳೆ ಮುನ್ಸೂಚನೆ"],
        ["Adequate for early land prep & kharif sowing", "ಮುಂಗಾರು ಬಿತ್ತನೆ ಮತ್ತು ಭೂಮಿ ಸಿದ್ಧತೆಗೆ ಸೂಕ್ತವಾಗಿದೆ"],
        ["Monsoon status: Normal onset expected across Southern Peninsula.", "ಮುಂಗಾರು ಸ್ಥಿತಿ: ದಕ್ಷಿಣ ಭಾರತದಲ್ಲಿ ವಾಡಿಕೆ ಮಳೆ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ."],
        ["🌡️ Temperature Range", "🌡️ ಉಷ್ಣಾಂಶದ ವ್ಯಾಪ್ತಿ"],
        ["Temperature Range", "ಉಷ್ಣಾಂಶದ ವ್ಯಾಪ್ತಿ"],
        ["Daily Temperature Window", "ದೈನಂದಿನ ಉಷ್ಣಾಂಶ"],
        ["Optimal range for C4 crops (Maize, Millets)", "ಸಿ೪ ಬೆಳೆಗಳಿಗೆ (ಮೆಕ್ಕೆಜೋಳ, ಸಿರಿಧಾನ್ಯ) ಸೂಕ್ತ ವಾತಾವರಣ"],
        ["Relative Humidity: 65% – 82% (Ideal vegetative growth window).", "ಸಾಪೇಕ್ಷ ಆರ್ದ್ರತೆ: ೬೫% – ೮೨% (ಉತ್ತಮ ಬೆಳವಣಿಗೆಯ ಹಂತ)."],
        ["🛡️ Spraying & Field Advisory", "🛡️ ಸಿಂಪರಣೆ ಮತ್ತು ಕೃಷಿ ಸಲಹೆ"],
        ["Spraying & Field Advisory", "ಸಿಂಪರಣೆ ಮತ್ತು ಕೃಷಿ ಸಲಹೆ"],
        ["Wind Speed & Conditions", "ಗಾಳಿಯ ವೇಗ ಮತ್ತು ಸ್ಥಿತಿ"],
        ["Safe for foliar nutrition & bio-spraying", "ಪೋಷಕಾಂಶ ಮತ್ತು ಕೀಟನಾಶಕ ಸಿಂಪರಣೆಗೆ ಸುರಕ್ಷಿತ"],
        ["Avoid spraying in direct midday sun; recommend early morning (7-10 AM).", "ಮಧ್ಯಾಹ್ನದ ಬಿಸಿಲಿನಲ್ಲಿ ಸಿಂಪಡಿಸಬೇಡಿ; ಮುಂಜಾನೆ (೭-೧೦ ಗಂಟೆ) ಸಿಂಪರಣೆ ಮಾಡಿ."],
        ["🌧️ Rain / Precip:", "🌧️ ಮಳೆ ಪ್ರಮಾಣ:"],
        ["Rain / Precip:", "ಮಳೆ ಪ್ರಮಾಣ:"],

        // Voice Chatbot Section
        ["1-to-1 Interactive Bilingual Voice Chatbot", "೧-ಟು-೧ ದ್ವಿಭಾಷಾ ಸಂವಾದಾತ್ಮಕ ಕೃಷಿ ಧ್ವನಿ ಸಹಾಯಕ"],
        ["Talk directly with Krishankura AI. Real-time voice conversion with dual Kannada and English replies in Sarvam AI human voice.", "ಕೃಷಾಂಕುರ AI ಜೊತೆ ನೇರವಾಗಿ ಮಾತನಾಡಿ. ಸರ್ವಂ AI ಮಾನವ ಧ್ವನಿಯಲ್ಲಿ ನೈಸರ್ಗಿಕ ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ತಕ್ಷಣ ಉತ್ತರ ಪಡೆಯಿರಿ."],
        ["Talk directly with KrishiMitra AI. Real-time voice conversion with dual Kannada and English replies in Sarvam AI human voice.", "ಕೃಷಾಂಕುರ AI ಜೊತೆ ನೇರವಾಗಿ ಮಾತನಾಡಿ. ಸರ್ವಂ AI ಮಾನವ ಧ್ವನಿಯಲ್ಲಿ ನೈಸರ್ಗಿಕ ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ತಕ್ಷಣ ಉತ್ತರ ಪಡೆಯಿರಿ."],
        ["Speaker:", "ಧ್ವನಿ ಸ್ಪೀಕರ್:"],
        ["Voice Lang:", "ಧ್ವನಿ ಭಾಷೆ:"],
        ["Pace:", "ವೇಗ:"],
        ["Clear Chat", "ಸಂಭಾಷಣೆ ಅಳಿಸಿ"],
        ["Hold to speak / Tap to record", "ಮಾತನಾಡಲು ಒತ್ತಿಹಿಡಿಯಿರಿ / ಟ್ಯಾಪ್ ಮಾಡಿ"],
        ["Type your farming question in Kannada or English...", "ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಯನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ..."],
        ["Send", "ಕಳುಹಿಸಿ"],
        ["Listening... Release to send", "ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇವೆ... ಕಳುಹಿಸಲು ಬಿಡಿ"],
        ["Processing voice input...", "ಧ್ವನಿ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ..."],
        ["Playing response...", "ಉತ್ತರ ಪ್ಲೇ ಆಗುತ್ತಿದೆ..."],
        ["Voice Synthesis: Ready", "ಧ್ವನಿ ಸಂಶ್ಲೇಷಣೆ: ಸಿದ್ಧವಾಗಿದೆ"],

        // Schemes Section
        ["Central & Karnataka State Agricultural Schemes", "ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ ರಾಜ್ಯ ಕೃಷಿ ಯೋಜನೆಗಳು"],
        ["Verified financial subsidies, PM-Kisan installments, crop insurance (PMFBY), and machinery grants matched to your land size.", "ನಿಮ್ಮ ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣಕ್ಕೆ ತಕ್ಕಂತೆ ಸಬ್ಸಿಡಿಗಳು, ಪಿಎಂ-ಕಿಸಾನ್, ಬೆಳೆ ವಿಮೆ ಮತ್ತು ಯಂತ್ರೋಪಕರಣ ಅನುದಾನಗಳು."],
        ["All Schemes", "ಎಲ್ಲಾ ಯೋಜನೆಗಳು"],
        ["Subsidies & Inputs", "ಸಬ್ಸಿಡಿ ಮತ್ತು ಪರಿಕರಗಳು"],
        ["Crop Insurance", "ಬೆಳೆ ವಿಮೆ"],
        ["Farm Machinery", "ಕೃಷಿ ಯಂತ್ರೋಪಕರಣ"],
        ["Solar & Micro-Irrigation", "ಸೌರ ಮತ್ತು ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ"],
        ["Credit & Direct Support", "ಸಾಲ ಮತ್ತು ನೇರ ನೆರವು"],
        ["Benefit", "ಪ್ರಯೋಜನ"],
        ["Eligibility", "ಅರ್ಹತೆ"],
        ["Key Documents", "ಅಗತ್ಯ ದಾಖಲೆಗಳು"],
        ["Apply on Official Portal ↗", "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ↗"],
        ["Potentially Relevant", "ಅನ್ವಯವಾಗುವ ಸಂಭವವಿದೆ"],

        // Marketplace Section
        ["Farmer-to-Farmer Marketplace & Equipment Rental Hub", "ರೈತರಿಂದ ರೈತರಿಗೆ ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಯಂತ್ರೋಪಕರಣ ಬಾಡಿಗೆ ಕೇಂದ್ರ"],
        ["Direct trading between verified Karnataka farmers. Rent tractors & harvesters, purchase certified seeds, or sell harvested crops at fair rates with zero middlemen fees.", "ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ರೈತರ ನಡುವೆ ನೇರ ವ್ಯಾಪಾರ. ಟ್ರ್ಯಾಕ್ಟರ್ ಬಾಡಿಗೆ, ಪ್ರಮಾಣೀಕೃತ ಬೀಜ ಖರೀದಿ ಮತ್ತು ಬೆಳೆ ಮಾರಾಟ."],
        ["All Listings", "ಎಲ್ಲಾ ಪ್ರಕಟಣೆಗಳು"],
        ["Equipment for Rent", "ಬಾಡಿಗೆ ಉಪಕರಣಗಳು"],
        ["Seeds & Inputs", "ಬೀಜ ಮತ್ತು ಪರಿಕರಗಳು"],
        ["Farm Produce", "ಕೃಷಿ ಉತ್ಪನ್ನಗಳು"],
        ["Post a New Listing", "ಹೊಸ ಪ್ರಕಟಣೆ ನೀಡಿ"],
        ["Contact Seller", "ಮಾರಾಟಗಾರರನ್ನು ಸಂಪರ್ಕಿಸಿ"],
        ["Verified Farmer", "ದೃಢೀಕೃತ ರೈತರು"],
        ["Available Immediately", "ತಕ್ಷಣ ಲಭ್ಯವಿದೆ"],

        // Profile Modal
        ["Farmer Agronomic Profile", "ರೈತರ ಕೃಷಿ ವಿವರ"],
        ["Stored securely in local session and SQLite for personalized advisory.", "ವೈಯಕ್ತಿಕ ಕೃಷಿ ಸಲಹೆಗಾಗಿ ಸ್ಥಳೀಯವಾಗಿ ಸುರಕ್ಷಿತವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ."],
        ["Farmer Name", "ರೈತರ ಹೆಸರು"],
        ["Registered Phone", "ನೋಂದಾಯಿತ ದೂರವಾಣಿ"],
        ["Farm Location", "ಜಮೀನಿನ ಸ್ಥಳ"],
        ["Operational Landholding", "ಬೇಸಾಯದ ವಿಸ್ತೀರ್ಣ"],
        ["Irrigation Source", "ನೀರಾವರಿ ಮೂಲ"],
        ["Edit Profile", "ವಿವರ ತಿದ್ದುಪಡಿ"],
        ["Close", "ಮುಚ್ಚಿ"],
        ["Save Profile", "ಉಳಿಸಿ"],

        // Footer
        ["About Krishankura AI", "ಕೃಷಾಂಕುರ AI ಬಗ್ಗೆ"],
        ["About KrishiMitra AI", "ಕೃಷಾಂಕುರ AI ಬಗ್ಗೆ"],
        ["An evidence-based digital agronomy platform built for Indian small and marginal farmers.", "ಭಾರತೀಯ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರಿಗಾಗಿ ವಿಜ್ಞಾನ ಆಧಾರಿತ ಡಿಜಿಟಲ್ ಕೃಷಿ ವೇದಿಕೆ."],
        ["Government Agricultural Helplines", "ಸರ್ಕಾರಿ ಕೃಷಿ ಸಹಾಯವಾಣಿಗಳು"],
        ["Kisan Call Center (Toll-Free): 1551", "ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ (ಉಚಿತ): 1551"],
        ["Raitha Samparka Kendra: 1800-425-3553", "ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ: 1800-425-3553"],
        ["PMFBY Crop Insurance: 1800-180-1551", "ಪಿಎಂಎಫ್‌ಬಿವೈ ಬೆಳೆ ವಿಮೆ: 1800-180-1551"],
        ["Kisan Credit Card (KCC) Support", "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (ಕೆಸಿಸಿ) ನೆರವು"],
        ["Privacy Protected", "ಗೌಪ್ಯತೆ ರಕ್ಷಿತ"],
        ["Built for Indian Farmers", "ಭಾರತೀಯ ರೈತರಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ"],
        ["High Performance Vanilla Web Stack", "ಹೆಚ್ಚಿನ ಕಾರ್ಯಕ್ಷಮತೆಯ ಜಾಲತಾಣ"],
        ["© 2026 Krishankura AI Platform. Developed for the Indian Agriculture & Farmer Innovation Hackathon.", "© ೨೦೨೬ ಕೃಷಾಂಕುರ AI ಪ್ಲಾಟ್‌ಫಾರ್ಮ್. ಭಾರತೀಯ ಕೃಷಿ ಮತ್ತು ರೈತ ಆವಿಷ್ಕಾರ ಹ್ಯಾಕಥಾನ್‌ಗಾಗಿ ಅಭಿವೃದ್ಧಿಪಡಿಸಲಾಗಿದೆ."],
        ["Developed for the Indian Agriculture & Farmer Innovation Hackathon.", "ಭಾರತೀಯ ಕೃಷಿ ಮತ್ತು ರೈತ ಆವಿಷ್ಕಾರ ಹ್ಯಾಕಥಾನ್‌ಗಾಗಿ ಅಭಿವೃದ್ಧಿಪಡಿಸಲಾಗಿದೆ."]
    ];

    // 3. Commodity Kannada & District Kannada Mappings
    const COMMODITY_MAP = {
        "Maize": "ಮೆಕ್ಕೆಜೋಳ",
        "Ragi": "ರಾಗಿ",
        "Paddy": "ಭತ್ತ",
        "Wheat": "ಗೋಧಿ",
        "Cotton": "ಹತ್ತಿ",
        "Bengal Gram": "ಕಡಲೆ",
        "Red Gram": "ತೊಗರಿ",
        "Groundnut": "ಕಡಲೆಕಾಯಿ",
        "Sunflower": "ಸೂರ್ಯಕಾಂತಿ",
        "Soybean": "ಸೋಯಾಬೀನ್",
        "Sugarcane": "ಕಬ್ಬು",
        "Onion": "ಈರುಳ್ಳಿ",
        "Tomato": "ಟೊಮ್ಯಾಟೊ",
        "Potato": "ಆಲೂಗಡ್ಡೆ",
        "Chilli": "ಹಸಿಮೆಣಸಿನಕಾಯಿ",
        "Turmeric": "ಅರಿಶಿನ",
        "Arecanut": "ಅಡಿಕೆ",
        "Coffee": "ಕಾಫಿ",
        "Jowar": "ಜೋಳ",
        "Bajra": "ಸಜ್ಜೆ"
    };

    const DISTRICT_MAP = {
        "Bagalkote": "ಬಾಗಲಕೋಟೆ",
        "Ballari": "ಬಳ್ಳಾರಿ",
        "Belagavi": "ಬೆಳಗಾವಿ",
        "Bengaluru Rural": "ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ",
        "Bengaluru Urban": "ಬೆಂಗಳೂರು ನಗರ",
        "Bidar": "ಬೀದರ್",
        "Chamarajanagara": "ಚಾಮರಾಜನಗರ",
        "Chikkaballapura": "ಚಿಕ್ಕಬಳ್ಳಾಪುರ",
        "Chikkamagaluru": "ಚಿಕ್ಕಮಗಳೂರು",
        "Chitradurga": "ಚಿತ್ರದುರ್ಗ",
        "Dakshina Kannada": "ದಕ್ಷಿಣ ಕನ್ನಡ",
        "Davanagere": "ದಾವಣಗೆರೆ",
        "Dharwad": "ಧಾರವಾಡ",
        "Gadag": "ಗದಗ",
        "Hassan": "ಹಾಸನ",
        "Haveri": "ಹಾವೇರಿ",
        "Kalaburagi": "ಕಲಬುರಗಿ",
        "Kodagu": "ಕೊಡಗು",
        "Kolar": "ಕೋಲಾರ",
        "Koppal": "ಕೊಪ್ಪಳ",
        "Mandya": "ಮಂಡ್ಯ",
        "Mysuru": "ಮೈಸೂರು",
        "Raichur": "ರಾಯಚೂರು",
        "Ramanagara": "ರಾಮನಗರ",
        "Shivamogga": "ಶಿವಮೊಗ್ಗ",
        "Tumakuru": "ತುಮಕೂರು",
        "Udupi": "ಉಡುಪಿ",
        "Uttara Kannada": "ಉತ್ತರ ಕನ್ನಡ",
        "Vijayapura": "ವಿಜಯಪುರ",
        "Vijayanagara": "ವಿಜಯನಗರ",
        "Yadgir": "ಯಾದಗಿರಿ"
    };

    const SOIL_TEXTURE_MAP = {
        "Sandy clay loam": "ಮರಳು ಜೇಡಿ ಗೋಡು ಮಣ್ಣು",
        "Sandy clay": "ಮರಳು ಜೇಡಿ ಮಣ್ಣು",
        "Clay loam": "ಜೇಡಿ ಗೋಡು ಮಣ್ಣು",
        "Clay": "ಜೇಡಿ ಮಣ್ಣು",
        "Sandy loam": "ಕೆಂಪು ಮರಳು ಗೋಡು ಮಣ್ಣು",
        "Loam": "ಗೋಡು ಮಣ್ಣು",
        "Silt loam": "ಮೆಕ್ಕಲು ಗೋಡು ಮಣ್ಣು",
        "Loamy sand": "ಗೋಡು ಮರಳು ಮಣ್ಣು",
        "Sand": "ಮರಳು ಮಣ್ಣು",
        "Black cotton": "ಕಪ್ಪು ಹತ್ತಿ ಮಣ್ಣು",
        "Red loam": "ಕೆಂಪು ಗೋಡು ಮಣ್ಣು"
    };

    const WEATHER_COND_MAP = {
        "Clear Sky": "ಸ್ವಚ್ಛ ಆಕಾಶ",
        "Mainly Clear": "ಹೆಚ್ಚಾಗಿ ಸ್ಪಷ್ಟ",
        "Partly Cloudy": "ಭಾಗಶಃ ಮೋಡ",
        "Overcast": "ಮೋಡ ಕವಿದ ವಾತಾವರಣ",
        "Foggy": "ದಟ್ಟ ಮಂಜು",
        "Depositing Rime Fog": "ಹಿಮ ಮಂಜು",
        "Light Drizzle": "ತೆಳು ತುಂತುರು ಮಳೆ",
        "Moderate Drizzle": "ಮಧ್ಯಮ ತುಂತುರು",
        "Dense Drizzle": "ದಟ್ಟ ತುಂತುರು ಮಳೆ",
        "Slight Rain": "ಸಾಧಾರಣ ಮಳೆ",
        "Moderate Rain": "ಮಧ್ಯಮ ಮಳೆ",
        "Heavy Rain": "ಭಾರೀ ಮಳೆ",
        "Slight Showers": "ಸಾಂದರ್ಭಿಕ ಮಳೆ",
        "Moderate Showers": "ಉತ್ತಮ ಮಳೆ",
        "Violent Rain Showers": "ಭಾರೀ ಗಾಳಿ ಮಳೆ",
        "Thunderstorm": "ಗುಡುಗು ಸಹಿತ ಮಳೆ"
    };

    // Current Active Language ('en' or 'kn')
    let currentLanguage = localStorage.getItem("krishimitra_interface_lang") || "en";

    // Helper: Lookup translated string by key
    function t(key, fallback = "") {
        const dict = UI_TRANSLATIONS[currentLanguage] || UI_TRANSLATIONS.en;
        return dict[key] || fallback || key;
    }

    // Helper: Convert commodity name
    function translateCommodity(name, lang = currentLanguage) {
        if (!name) return "";
        if (lang === "kn") return COMMODITY_MAP[name] || name;
        // Invert lookup if currently in kn
        for (const [en, kn] of Object.entries(COMMODITY_MAP)) {
            if (name.includes(kn)) return en;
        }
        return name;
    }

    // Helper: Convert district name
    function translateDistrict(name, lang = currentLanguage) {
        if (!name) return "";
        if (lang === "kn") return DISTRICT_MAP[name] || name;
        for (const [en, kn] of Object.entries(DISTRICT_MAP)) {
            if (name.includes(kn)) return en;
        }
        return name;
    }

    // Core: Walk text nodes and translate bidirectionally
    function translateDOMTextNodes(rootElement, targetLang) {
        const walker = document.createTreeWalker(
            rootElement || document.body,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: function (node) {
                    if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                    const parent = node.parentElement;
                    if (!parent) return NodeFilter.FILTER_REJECT;
                    const tag = parent.tagName.toUpperCase();
                    if (["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE"].includes(tag)) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    if (parent.id === "btnLangEn" || parent.id === "btnLangKn" || parent.classList.contains("lang-pill-btn")) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        const nodes = [];
        while (walker.nextNode()) {
            nodes.push(walker.currentNode);
        }

        // Sort phrase pairs by descending string length so compound phrases match before single words
        const sortedPairs = [...PHRASE_PAIRS].sort((a, b) => {
            return targetLang === "kn"
                ? (b[0].length - a[0].length)
                : (b[1].length - a[1].length);
        });

        nodes.forEach(node => {
            let text = node.nodeValue;
            let trimmed = text.trim();
            if (!trimmed) return;

            // Check exact phrase matches first
            for (const [en, kn] of sortedPairs) {
                if (targetLang === "kn") {
                    if (trimmed === en) {
                        node.nodeValue = text.replace(en, kn);
                        return;
                    } else if (text.includes(en) && en.length > 3) {
                        text = text.replace(new RegExp(escapeRegExp(en), "g"), kn);
                    }
                } else {
                    if (trimmed === kn) {
                        node.nodeValue = text.replace(kn, en);
                        return;
                    } else if (text.includes(kn) && kn.length > 2) {
                        text = text.replace(new RegExp(escapeRegExp(kn), "g"), en);
                    }
                }
            }
            node.nodeValue = text;
        });

        // Translate Placeholders on inputs & textareas
        const inputs = (rootElement || document).querySelectorAll("input[placeholder], textarea[placeholder]");
        inputs.forEach(input => {
            const ph = input.getAttribute("placeholder");
            if (!ph) return;
            for (const [en, kn] of PHRASE_PAIRS) {
                if (targetLang === "kn" && ph.includes(en)) {
                    input.setAttribute("placeholder", ph.replace(en, kn));
                    break;
                } else if (targetLang === "en" && ph.includes(kn)) {
                    input.setAttribute("placeholder", ph.replace(kn, en));
                    break;
                }
            }
        });

        // Translate Select Dropdown Options while preserving exact backend values
        const selects = (rootElement || document).querySelectorAll("select");
        selects.forEach(select => {
            if (select.id === "selectVoiceSpeaker" || select.id === "selectChatLang") return;
            Array.from(select.options).forEach(opt => {
                const txt = opt.textContent.trim();
                for (const [en, kn] of PHRASE_PAIRS) {
                    if (targetLang === "kn" && txt === en) {
                        opt.textContent = kn;
                        break;
                    } else if (targetLang === "en" && txt === kn) {
                        opt.textContent = en;
                        break;
                    }
                }
                const rawVal = opt.value;
                if (rawVal && rawVal !== "all" && DISTRICT_MAP[rawVal]) {
                    opt.textContent = (targetLang === "kn") ? DISTRICT_MAP[rawVal] : rawVal;
                }
                if (rawVal && rawVal !== "all" && COMMODITY_MAP[rawVal]) {
                    opt.textContent = (targetLang === "kn") ? `${COMMODITY_MAP[rawVal]} (${rawVal})` : rawVal;
                }
            });
        });
    }

    function escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    // Set and Apply Language across entire Platform
    async function setAppLanguage(lang, syncBackend = true) {
        currentLanguage = (lang === "kn") ? "kn" : "en";
        document.documentElement.lang = currentLanguage;
        localStorage.setItem("krishimitra_interface_lang", currentLanguage);

        // Update header language button classes
        const btnEn = document.getElementById("btnLangEn");
        const btnKn = document.getElementById("btnLangKn");
        if (btnEn && btnKn) {
            if (currentLanguage === "kn") {
                btnKn.classList.add("active");
                btnEn.classList.remove("active");
            } else {
                btnEn.classList.add("active");
                btnKn.classList.remove("active");
            }
        }

        // Synchronize Chatbot Voice Language selection
        const selectChatLang = document.getElementById("selectChatLang");
        if (selectChatLang) {
            selectChatLang.value = (currentLanguage === "kn") ? "Kannada" : "English";
        }

        // Apply translations across all text nodes and data-i18n attributes
        translateDOMTextNodes(document.body, currentLanguage);

        // Dispatch a custom event so dynamic tables, charts, or views can re-render
        window.dispatchEvent(new CustomEvent("krishimitra:languageChanged", {
            detail: { language: currentLanguage }
        }));

        // Notify backend server of language state
        if (syncBackend) {
            try {
                await fetch("/api/set-language", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ language: currentLanguage })
                });
            } catch (err) {
                console.warn("Backend language sync notice:", err);
            }
        }
    }

    // Expose Global API
    window.KrishiTranslations = {
        t,
        setAppLanguage,
        getCurrentLang: () => currentLanguage,
        translateCommodity,
        translateDistrict,
        COMMODITY_MAP,
        DISTRICT_MAP,
        SOIL_TEXTURE_MAP,
        WEATHER_COND_MAP,
        PHRASE_PAIRS,
        UI_TRANSLATIONS
    };

    window.t = t;
    window.setInterfaceLanguage = setAppLanguage;

    // Auto-initialize on DOMContentLoaded
    document.addEventListener("DOMContentLoaded", () => {
        const savedLang = localStorage.getItem("krishimitra_interface_lang") || "en";
        if (savedLang === "kn") {
            setAppLanguage("kn", false);
        }
    });

})();
