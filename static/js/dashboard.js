/**
 * KrishiMitra AI - Unified Frontend Controller
 * ============================================
 * Manages:
 * 1. Top Navigation & Smooth Section Scrolling
 * 2. Market Prices & APMC Mandi Transport Calculator
 * 3. Farm Geolocation & Farmer Parameters persistence (/api/farm-profile)
 * 4. Environmental Intelligence (Google Earth Engine Soil Texture & Open-Meteo Weather)
 * 5. Location-Specific AI Crop Recommendation System (/api/crop-recommendations)
 * 6. 11-Phase Farming Calendar, Day-Specific Task Finder & Cultivation Budget
 * 7. Live Government Schemes Retrieval & Filtering (/api/government-schemes)
 * 8. Farmer Marketplace & Inquiry Modal
 * 9. Synchronization with KrishiMitra Voice Chatbot Memory
 */

document.addEventListener("DOMContentLoaded", () => {
    // Karnataka Districts Reference Coordinates
    const KARNATAKA_DISTRICTS = {
        "Bagalkote": { lat: 16.1691, lon: 75.6615 },
        "Ballari": { lat: 15.1394, lon: 76.9214 },
        "Belagavi": { lat: 15.8497, lon: 74.4977 },
        "Bengaluru Rural": { lat: 13.2257, lon: 77.5750 },
        "Bengaluru Urban": { lat: 12.9716, lon: 77.5946 },
        "Bidar": { lat: 17.9104, lon: 77.5199 },
        "Chamarajanagara": { lat: 11.9261, lon: 76.9437 },
        "Chikkaballapura": { lat: 13.4325, lon: 77.7275 },
        "Chikkamagaluru": { lat: 13.3161, lon: 75.7720 },
        "Chitradurga": { lat: 14.2251, lon: 76.3980 },
        "Dakshina Kannada": { lat: 12.8703, lon: 74.8806 },
        "Davanagere": { lat: 14.4644, lon: 75.9218 },
        "Dharwad": { lat: 15.4589, lon: 75.0078 },
        "Gadag": { lat: 15.4316, lon: 75.6355 },
        "Hassan": { lat: 13.0072, lon: 76.1029 },
        "Haveri": { lat: 14.7954, lon: 75.3991 },
        "Kalaburagi": { lat: 17.3297, lon: 76.8343 },
        "Kodagu": { lat: 12.4244, lon: 75.7382 },
        "Kolar": { lat: 13.1367, lon: 78.1291 },
        "Koppal": { lat: 15.3468, lon: 76.1557 },
        "Mandya": { lat: 12.5229, lon: 76.8978 },
        "Mysuru": { lat: 12.2958, lon: 76.6394 },
        "Raichur": { lat: 16.2120, lon: 77.3439 },
        "Ramanagara": { lat: 12.7209, lon: 77.2799 },
        "Shivamogga": { lat: 13.9299, lon: 75.5681 },
        "Tumakuru": { lat: 13.3392, lon: 77.1017 },
        "Udupi": { lat: 13.3409, lon: 74.7421 },
        "Uttara Kannada": { lat: 14.7937, lon: 74.5540 },
        "Vijayapura": { lat: 16.8302, lon: 75.7100 },
        "Vijayanagara": { lat: 15.2689, lon: 76.3909 },
        "Yadgir": { lat: 16.7628, lon: 77.1442 }
    };

    // Application State
    const appState = {
        farmerName: "Ganesh",
        farmerPhone: "9123456789",
        stateName: "Karnataka",
        districtName: "Mysuru",
        latitude: 12.3356,
        longitude: 76.6197,
        acres: 5.0,
        irrigation: "Rainfed",
        plantingMonth: "June",
        farmingGoal: "Maximize Net Profit",
        soilType: null,
        weatherSummary: null,
        environmentalData: null,
        recommendations: null,
        lastSaved: null,
        schemesData: []
    };

    // =========================================================================
    // 1. TOP NAVIGATION & DEDICATED FEATURE PAGE ROUTER
    // =========================================================================
    const topNavMenu = document.getElementById("topNavMenu");
    const navButtons = document.querySelectorAll(".nav-link-btn");
    const mobileMenuToggle = document.getElementById("mobileMenuToggle");
    const featurePages = document.querySelectorAll(".feature-page");

    const PAGE_MAP = {
        "home": "page-home",
        "page-home": "page-home",
        "section-hero": "page-home",
        "markets": "page-markets",
        "page-markets": "page-markets",
        "section-markets": "page-markets",
        "guidance": "page-guidance",
        "page-guidance": "page-guidance",
        "section-guidance": "page-guidance",
        "weather": "page-weather",
        "page-weather": "page-weather",
        "section-weather": "page-weather",
        "schemes": "page-schemes",
        "page-schemes": "page-schemes",
        "section-schemes": "page-schemes",
        "chatbot": "page-chatbot",
        "page-chatbot": "page-chatbot",
        "section-chatbot": "page-chatbot",
        "login": "page-login",
        "page-login": "page-login",
        "auth": "page-login",
        "get-started": "page-login",
        "signup": "page-login"
    };

    function navigateToPage(targetId, updateHash = true) {
        const resolvedPageId = PAGE_MAP[targetId] || "page-home";
        const targetPage = document.getElementById(resolvedPageId);

        // Hide all feature pages, show only target page
        featurePages.forEach(p => p.classList.remove("active-page"));
        if (targetPage) {
            targetPage.classList.add("active-page");
        } else {
            const home = document.getElementById("page-home");
            if (home) home.classList.add("active-page");
        }

        // Update active nav button
        navButtons.forEach(btn => {
            const btnTarget = btn.dataset.target;
            const isMatch = (btnTarget === resolvedPageId) || (PAGE_MAP[btnTarget] === resolvedPageId);
            btn.classList.toggle("active", isMatch);
        });

        // Close mobile nav drawer if open
        if (topNavMenu && topNavMenu.classList.contains("mobile-open")) {
            topNavMenu.classList.remove("mobile-open");
        }

        // Smooth scroll to top of platform
        window.scrollTo({ top: 0, behavior: "smooth" });

        // Update URL hash without jumping
        if (updateHash) {
            const hashVal = resolvedPageId.replace("page-", "");
            if (window.history && window.history.pushState) {
                window.history.pushState(null, null, `#${hashVal}`);
            } else {
                window.location.hash = hashVal;
            }
        }

        // Re-resize Chart.js if navigating to market trends page
        if (resolvedPageId === "page-markets" && window.marketTrendChartInstance) {
            setTimeout(() => {
                try {
                    window.marketTrendChartInstance.resize();
                } catch (e) {
                    console.warn("Chart resize:", e);
                }
            }, 60);
        }
    }

    // Expose globally so inline onclick handlers work
    window.navigateToPage = navigateToPage;

    // Attach click listeners to all nav buttons
    navButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.dataset.target;
            navigateToPage(targetId);
        });
    });

    if (mobileMenuToggle && topNavMenu) {
        mobileMenuToggle.addEventListener("click", () => {
            topNavMenu.classList.toggle("mobile-open");
        });
    }

    // Listen to browser hash changes & URL query parameters (Back/Forward, Bookmarks)
    function handleHashRoute() {
        const hash = (window.location.hash || "").replace("#", "").trim();
        const urlParams = new URLSearchParams(window.location.search);
        const viewParam = urlParams.get("view");
        const targetRoute = hash || viewParam;

        if (targetRoute && PAGE_MAP[targetRoute]) {
            navigateToPage(PAGE_MAP[targetRoute], false);
        } else if (targetRoute === "marketplace") {
            navigateToPage("page-markets", true);
        } else {
            navigateToPage("page-home", false);
        }
    }

    window.addEventListener("hashchange", handleHashRoute);

    // Initial route check on page load
    setTimeout(handleHashRoute, 20);

    // =========================================================================
    // 2. LANGUAGE SELECTOR (EN / KANNADA)
    // =========================================================================
    const btnLangEn = document.getElementById("btnLangEn");
    const btnLangKn = document.getElementById("btnLangKn");
    const selectChatLang = document.getElementById("selectChatLang");

    function setInterfaceLanguage(lang) {
        if (window.KrishiTranslations && typeof window.KrishiTranslations.setAppLanguage === "function") {
            window.KrishiTranslations.setAppLanguage(lang, true);
        } else {
            if (lang === "kn") {
                if (btnLangKn) btnLangKn.classList.add("active");
                if (btnLangEn) btnLangEn.classList.remove("active");
                if (selectChatLang) selectChatLang.value = "Kannada";
                localStorage.setItem("krishimitra_interface_lang", "kn");
            } else {
                if (btnLangEn) btnLangEn.classList.add("active");
                if (btnLangKn) btnLangKn.classList.remove("active");
                if (selectChatLang) selectChatLang.value = "English";
                localStorage.setItem("krishimitra_interface_lang", "en");
            }
        }
    }

    if (btnLangEn) btnLangEn.addEventListener("click", () => setInterfaceLanguage("en"));
    if (btnLangKn) btnLangKn.addEventListener("click", () => setInterfaceLanguage("kn"));

    // Re-render dynamic modules upon language switch
    window.addEventListener("krishimitra:languageChanged", (e) => {
        const lang = e.detail ? e.detail.language : "en";
        // 1. Re-render APMC Market table if active
        if (typeof loadKrishiMarataVahiniPrices === "function") {
            loadKrishiMarataVahiniPrices();
        }
        // 2. Re-render Climate Daily Cards
        if (typeof renderClimateDailyCards === "function") {
            renderClimateDailyCards(appState.currentClimateMode || "forecast");
        }
        // 3. Re-render Soil Profile & Location
        if (appState.lastEnvData && typeof renderEnvironmentalResults === "function") {
            renderEnvironmentalResults(appState.lastEnvData);
        }
        // 4. Re-render Crop Recommendations
        if (appState.lastRecsData && typeof renderCropRecommendations === "function") {
            renderCropRecommendations(appState.lastRecsData);
        }
        // 5. Re-render Government Schemes
        if (typeof loadGovernmentSchemes === "function") {
            const activePill = document.querySelector("#schemesCategoryPills .pill-btn.active");
            const cat = activePill ? activePill.dataset.category : "all";
            loadGovernmentSchemes(cat);
        }
    });

    // =========================================================================
    // 3. USER PROFILE MODAL & PERSISTENCE (/api/farm-profile)
    // =========================================================================
    const btnOpenProfile = document.getElementById("btnOpenProfile");
    const profileModal = document.getElementById("profileModal");
    const btnCloseProfile = document.getElementById("btnCloseProfile");
    const btnCloseProfileBtn = document.getElementById("btnCloseProfileBtn");
    const headerFarmerName = document.getElementById("headerFarmerName");

    function openProfileModal() {
        if (profileModal) {
            document.getElementById("modalProfileName").textContent = appState.farmerName || "Farmer";
            document.getElementById("modalProfilePhone").textContent = appState.farmerPhone || "Not set";
            document.getElementById("modalProfileLoc").textContent = `${appState.districtName}, ${appState.stateName}`;
            document.getElementById("modalProfileAcres").textContent = `${appState.acres} Acres (${appState.irrigation})`;
            profileModal.classList.add("active");
        }
    }

    function closeProfileModal() {
        if (profileModal) profileModal.classList.remove("active");
    }

    if (btnOpenProfile) btnOpenProfile.addEventListener("click", openProfileModal);
    if (btnCloseProfile) btnCloseProfile.addEventListener("click", closeProfileModal);
    if (btnCloseProfileBtn) btnCloseProfileBtn.addEventListener("click", closeProfileModal);

    // =========================================================================
    // 4. KRISHI MARATA VAHINI: APMC MARKET PRICES & VOICE INTEGRATION
    // =========================================================================
    // 3. APMC HISTORICAL PRICE TRENDS & GRAPHICAL VISUALIZATION
    // =========================================================================
    let marketChartInstance = null;
    let currentTrendPeriod = 7;
    let currentTrendCommodity = "Maize";
    let currentTrendMarket = "";

    const btnTrend7d = document.getElementById("btnTrend7d");
    const btnTrend30d = document.getElementById("btnTrend30d");
    const trendCommoditySelect = document.getElementById("trendCommoditySelect");
    const trendMarketSelect = document.getElementById("trendMarketSelect");
    const btnAskTrendVoice = document.getElementById("btnAskTrendVoice");

    function updateTrendPeriodButtons(days) {
        currentTrendPeriod = days;
        if (btnTrend7d && btnTrend30d) {
            if (days === 7) {
                btnTrend7d.style.background = "#FFFFFF";
                btnTrend7d.style.color = "var(--brand-primary)";
                btnTrend7d.style.boxShadow = "0 1px 3px rgba(0,0,0,0.08)";
                btnTrend7d.classList.add("active");

                btnTrend30d.style.background = "transparent";
                btnTrend30d.style.color = "var(--text-secondary)";
                btnTrend30d.style.boxShadow = "none";
                btnTrend30d.classList.remove("active");
            } else {
                btnTrend30d.style.background = "#FFFFFF";
                btnTrend30d.style.color = "var(--brand-primary)";
                btnTrend30d.style.boxShadow = "0 1px 3px rgba(0,0,0,0.08)";
                btnTrend30d.classList.add("active");

                btnTrend7d.style.background = "transparent";
                btnTrend7d.style.color = "var(--text-secondary)";
                btnTrend7d.style.boxShadow = "none";
                btnTrend7d.classList.remove("active");
            }
        }
    }

    if (btnTrend7d) {
        btnTrend7d.addEventListener("click", () => {
            updateTrendPeriodButtons(7);
            loadMarketTrendAnalytics(currentTrendCommodity, currentTrendMarket, 7);
        });
    }

    if (btnTrend30d) {
        btnTrend30d.addEventListener("click", () => {
            updateTrendPeriodButtons(30);
            loadMarketTrendAnalytics(currentTrendCommodity, currentTrendMarket, 30);
        });
    }

    if (trendCommoditySelect) {
        trendCommoditySelect.addEventListener("change", (e) => {
            currentTrendCommodity = e.target.value;
            currentTrendMarket = "";
            loadMarketTrendAnalytics(currentTrendCommodity, "", currentTrendPeriod);
        });
    }

    if (trendMarketSelect) {
        trendMarketSelect.addEventListener("change", (e) => {
            currentTrendMarket = e.target.value;
            loadMarketTrendAnalytics(currentTrendCommodity, currentTrendMarket, currentTrendPeriod);
        });
    }

    if (btnAskTrendVoice) {
        btnAskTrendVoice.addEventListener("click", () => {
            const periodKn = currentTrendPeriod === 7 ? "೭ ದಿನಗಳಲ್ಲಿ" : "೧ ತಿಂಗಳಲ್ಲಿ";
            const periodEn = currentTrendPeriod === 7 ? "last 7 days" : "last 1 month";
            const promptText = `ಕಳೆದ ${periodKn} ${currentTrendCommodity} ಬೆಲೆ ಹೇಗಿತ್ತು? (What was the price trend for ${currentTrendCommodity} over the ${periodEn}?)`;
            navigateToPage("page-chatbot");

            const inputChat = document.getElementById("inputUserChat");
            const btnSend = document.getElementById("btnSendChat");
            if (inputChat) {
                inputChat.value = promptText;
                if (btnSend) setTimeout(() => btnSend.click(), 300);
            }
        });
    }

    function renderMarketPriceChart(data) {
        const canvas = document.getElementById("marketPriceChart");
        if (!canvas) return;

        if (typeof Chart !== "undefined") {
            if (marketChartInstance) {
                marketChartInstance.destroy();
                marketChartInstance = null;
            }

            const ctx = canvas.getContext("2d");
            const mspLineData = new Array(data.labels.length).fill(data.msp_price);

            const grad = ctx.createLinearGradient(0, 0, 0, 320);
            grad.addColorStop(0, "rgba(23, 77, 53, 0.20)");
            grad.addColorStop(1, "rgba(23, 77, 53, 0.01)");

            marketChartInstance = new Chart(ctx, {
                data: {
                    labels: data.labels,
                    datasets: [
                        {
                            type: "line",
                            label: "Modal Price (ಮಾದರಿ ದರ)",
                            data: data.modal_prices,
                            borderColor: "#174D35",
                            backgroundColor: grad,
                            fill: true,
                            tension: 0.35,
                            borderWidth: 3,
                            pointBackgroundColor: "#174D35",
                            pointBorderColor: "#FFFFFF",
                            pointBorderWidth: 2,
                            pointRadius: 4,
                            pointHoverRadius: 7,
                            yAxisID: "y"
                        },
                        {
                            type: "line",
                            label: "Max Price (ಗರಿಷ್ಠ)",
                            data: data.max_prices,
                            borderColor: "#A3BF9E",
                            borderDash: [5, 4],
                            borderWidth: 1.5,
                            pointRadius: 0,
                            fill: false,
                            tension: 0.3,
                            yAxisID: "y"
                        },
                        {
                            type: "line",
                            label: "Min Price (ಕನಿಷ್ಠ)",
                            data: data.min_prices,
                            borderColor: "#A3BF9E",
                            borderDash: [5, 4],
                            borderWidth: 1.5,
                            pointRadius: 0,
                            fill: "-1",
                            backgroundColor: "rgba(163, 191, 158, 0.12)",
                            tension: 0.3,
                            yAxisID: "y"
                        },
                        {
                            type: "line",
                            label: "Govt MSP (ಬೆಂಬಲ ಬೆಲೆ)",
                            data: mspLineData,
                            borderColor: "#C4A46C",
                            borderDash: [6, 4],
                            borderWidth: 2,
                            pointRadius: 0,
                            fill: false,
                            yAxisID: "y"
                        },
                        {
                            type: "bar",
                            label: "Arrivals (Quintals)",
                            data: data.arrivals,
                            backgroundColor: "rgba(163, 191, 158, 0.35)",
                            borderRadius: 4,
                            barThickness: data.labels.length > 15 ? 10 : 24,
                            yAxisID: "y1"
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                        mode: "index",
                        intersect: false
                    },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: "rgba(23, 37, 29, 0.95)",
                            titleFont: { size: 13, family: "'Plus Jakarta Sans', sans-serif", weight: "700" },
                            bodyFont: { size: 12, family: "'Inter', sans-serif" },
                            padding: 12,
                            cornerRadius: 10,
                            callbacks: {
                                label: function(context) {
                                    if (context.dataset.yAxisID === "y1") {
                                        return `📦 Daily Arrivals: ${context.parsed.y.toLocaleString("en-IN")} Qtl`;
                                    }
                                    return `${context.dataset.label}: ₹${context.parsed.y.toLocaleString("en-IN")} / Qtl`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: {
                                font: { size: 11, family: "'Inter', sans-serif" },
                                color: "#647067",
                                maxRotation: 45
                            }
                        },
                        y: {
                            type: "linear",
                            display: true,
                            position: "left",
                            grid: { color: "rgba(226, 232, 225, 0.7)" },
                            ticks: {
                                font: { size: 11, family: "'Inter', sans-serif" },
                                color: "#647067",
                                callback: function(value) {
                                    return "₹" + value.toLocaleString("en-IN");
                                }
                            }
                        },
                        y1: {
                            type: "linear",
                            display: true,
                            position: "right",
                            grid: { drawOnChartArea: false },
                            ticks: {
                                font: { size: 10, family: "'Inter', sans-serif" },
                                color: "#A3BF9E",
                                callback: function(value) {
                                    return value + " Qtl";
                                }
                            }
                        }
                    }
                }
            });
        } else {
            drawFallbackCanvasChart(canvas, data);
        }
    }

    function drawFallbackCanvasChart(canvas, data) {
        const ctx = canvas.getContext("2d");
        const w = canvas.width = canvas.parentElement.clientWidth || 800;
        const h = canvas.height = 300;
        ctx.clearRect(0, 0, w, h);

        const padLeft = 60, padRight = 30, padTop = 30, padBottom = 40;
        const chartW = w - padLeft - padRight;
        const chartH = h - padTop - padBottom;

        const prices = data.modal_prices;
        const minP = Math.min(...data.min_prices, data.msp_price) * 0.95;
        const maxP = Math.max(...data.max_prices, data.msp_price) * 1.05;

        // Draw axes
        ctx.strokeStyle = "#E2E8DF";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, padTop);
        ctx.lineTo(padLeft, padTop + chartH);
        ctx.lineTo(padLeft + chartW, padTop + chartH);
        ctx.stroke();

        // Draw grid lines
        ctx.fillStyle = "#68746A";
        ctx.font = "11px Inter, sans-serif";
        ctx.textAlign = "right";
        for (let i = 0; i <= 4; i++) {
            const val = minP + (maxP - minP) * (i / 4);
            const y = padTop + chartH - (i / 4) * chartH;
            ctx.fillText("₹" + Math.round(val), padLeft - 8, y + 4);
            ctx.strokeStyle = "rgba(226, 232, 223, 0.5)";
            ctx.beginPath();
            ctx.moveTo(padLeft, y);
            ctx.lineTo(padLeft + chartW, y);
            ctx.stroke();
        }

        // Draw MSP line
        const mspY = padTop + chartH - ((data.msp_price - minP) / (maxP - minP)) * chartH;
        ctx.strokeStyle = "#D8AC55";
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(padLeft, mspY);
        ctx.lineTo(padLeft + chartW, mspY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw Modal line
        const stepX = chartW / (prices.length - 1 || 1);
        ctx.strokeStyle = "#245C43";
        ctx.lineWidth = 3;
        ctx.beginPath();
        prices.forEach((p, idx) => {
            const x = padLeft + idx * stepX;
            const y = padTop + chartH - ((p - minP) / (maxP - minP)) * chartH;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Draw Points
        ctx.textAlign = "center";
        prices.forEach((p, idx) => {
            const x = padLeft + idx * stepX;
            const y = padTop + chartH - ((p - minP) / (maxP - minP)) * chartH;
            ctx.fillStyle = "#245C43";
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();

            if (idx % Math.ceil(prices.length / 7) === 0 || idx === prices.length - 1) {
                ctx.fillStyle = "#68746A";
                ctx.fillText(data.labels[idx] || "", x, padTop + chartH + 18);
            }
        });
    }

    async function loadMarketTrendAnalytics(commodity = currentTrendCommodity, market = currentTrendMarket, days = currentTrendPeriod) {
        currentTrendCommodity = commodity;
        currentTrendMarket = market;
        currentTrendPeriod = days;

        const overlay = document.getElementById("chartLoadingOverlay");
        if (overlay) overlay.style.display = "flex";

        try {
            const url = `/api/market-prices/history?commodity=${encodeURIComponent(commodity)}&market=${encodeURIComponent(market || "")}&days=${days}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();

            // 1. Update KPI Cards
            const kpiPresentPrice = document.getElementById("kpiPresentPrice");
            const kpiPresentRange = document.getElementById("kpiPresentRange");
            const kpi7dPrice = document.getElementById("kpi7dPrice");
            const kpi7dDiff = document.getElementById("kpi7dDiff");
            const kpi7dBadge = document.getElementById("kpi7dBadge");
            const kpi30dPrice = document.getElementById("kpi30dPrice");
            const kpi30dDiff = document.getElementById("kpi30dDiff");
            const kpi30dBadge = document.getElementById("kpi30dBadge");
            const kpiMspPrice = document.getElementById("kpiMspPrice");
            const kpiMspStatus = document.getElementById("kpiMspStatus");
            const chartDataTimestamp = document.getElementById("chartDataTimestamp");

            if (kpiPresentPrice) kpiPresentPrice.textContent = `₹${data.present_price.toLocaleString("en-IN")}`;
            if (kpiPresentRange) kpiPresentRange.textContent = `Min: ₹${data.present_min.toLocaleString("en-IN")} | Max: ₹${data.present_max.toLocaleString("en-IN")}`;

            if (kpi7dPrice) kpi7dPrice.innerHTML = `₹${data.price_7_days_ago.toLocaleString("en-IN")} <span style="font-size: 13px; font-weight: 500; color: var(--text-secondary);">7d ago</span>`;
            if (kpi7dDiff) {
                const isPos = data.change_7d >= 0;
                kpi7dDiff.textContent = `${isPos ? "▲ +" : "▼ "}₹${Math.abs(data.change_7d)} / Qtl in past week`;
                kpi7dDiff.style.color = isPos ? "var(--brand-primary)" : "var(--market-down)";
            }
            if (kpi7dBadge) {
                kpi7dBadge.textContent = data.change_7d_percent;
                kpi7dBadge.className = `badge ${data.change_7d >= 0 ? "success" : "danger"}`;
            }

            if (kpi30dPrice) kpi30dPrice.innerHTML = `₹${data.price_30_days_ago.toLocaleString("en-IN")} <span style="font-size: 13px; font-weight: 500; color: var(--text-secondary);">30d ago</span>`;
            if (kpi30dDiff) {
                const isPos = data.change_30d >= 0;
                kpi30dDiff.textContent = `${isPos ? "▲ +" : "▼ "}₹${Math.abs(data.change_30d)} / Qtl in past month`;
                kpi30dDiff.style.color = isPos ? "var(--brand-primary)" : "var(--market-down)";
            }
            if (kpi30dBadge) {
                kpi30dBadge.textContent = data.change_30d_percent;
                kpi30dBadge.className = `badge ${data.change_30d >= 0 ? "success" : "danger"}`;
            }

            if (kpiMspPrice) kpiMspPrice.textContent = `₹${data.msp_price.toLocaleString("en-IN")}`;
            if (kpiMspStatus) {
                if (data.msp_diff > 0) {
                    kpiMspStatus.textContent = `+₹${data.msp_diff} above MSP benchmark`;
                    kpiMspStatus.style.color = "var(--brand-primary)";
                } else if (data.msp_diff < 0) {
                    kpiMspStatus.textContent = `-₹${Math.abs(data.msp_diff)} below MSP benchmark`;
                    kpiMspStatus.style.color = "var(--market-down)";
                } else {
                    kpiMspStatus.textContent = `Trading at official MSP benchmark`;
                    kpiMspStatus.style.color = "var(--text-secondary)";
                }
            }

            if (chartDataTimestamp) {
                chartDataTimestamp.textContent = `Market: ${data.market} (${data.district}) • Source: Krishi Marata Vahini • Updated: Today`;
            }

            // 2. Populate Markets Dropdown if needed
            if (trendMarketSelect && data.available_markets && data.available_markets.length > 0) {
                const currentVal = trendMarketSelect.value;
                trendMarketSelect.innerHTML = "";
                data.available_markets.forEach(m => {
                    const opt = document.createElement("option");
                    opt.value = m.market;
                    opt.textContent = `${m.market} (₹${m.modal_price})`;
                    if (m.market === data.market || m.market === currentVal) opt.selected = true;
                    trendMarketSelect.appendChild(opt);
                });
            }

            // Sync commodity dropdown
            if (trendCommoditySelect && trendCommoditySelect.value !== data.commodity) {
                trendCommoditySelect.value = data.commodity;
            }

            // 3. Render Chart
            renderMarketPriceChart(data);

        } catch (err) {
            console.error("Failed to load market trend analytics:", err);
        } finally {
            if (overlay) overlay.style.display = "none";
        }
    }

    // =========================================================================
    // 3B. KRISHI MARATA VAHINI APMC MARKET DATA TABLE
    // =========================================================================
    const marketCommodityFilter = document.getElementById("marketCommodityFilter");
    const marketDistrictFilter = document.getElementById("marketDistrictFilter");
    const marketSearchInput = document.getElementById("marketSearchInput");
    const marketTableBody = document.getElementById("marketTableBody");
    const kmvAvgPriceDisplay = document.getElementById("kmvAvgPriceDisplay");
    const kmvTotalArrivalsDisplay = document.getElementById("kmvTotalArrivalsDisplay");
    const btnCalculateMandiCost = document.getElementById("btnCalculateMandiCost");
    const mandiYieldInput = document.getElementById("mandiYieldInput");
    const mandiCostDisplay = document.getElementById("mandiCostDisplay");

    async function loadKrishiMarataVahiniPrices() {

        if (!marketTableBody) return;

        const commVal = marketCommodityFilter ? marketCommodityFilter.value : "all";
        const distVal = marketDistrictFilter ? marketDistrictFilter.value : "all";
        const searchVal = marketSearchInput ? marketSearchInput.value.trim() : "";

        let url = "/api/market-prices?";
        const params = [];
        if (commVal && commVal !== "all") params.push(`commodity=${encodeURIComponent(commVal)}`);
        if (distVal && distVal !== "all") params.push(`district=${encodeURIComponent(distVal)}`);
        if (searchVal) params.push(`search=${encodeURIComponent(searchVal)}`);
        url += params.join("&");

        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            const records = data.records || [];

            if (kmvAvgPriceDisplay && data.state_avg_modal_price) {
                kmvAvgPriceDisplay.textContent = `₹${Math.round(data.state_avg_modal_price).toLocaleString('en-IN')} / Qtl`;
            }
            if (kmvTotalArrivalsDisplay && data.total_arrivals_qtl) {
                kmvTotalArrivalsDisplay.textContent = `${data.total_arrivals_qtl.toLocaleString('en-IN')} Qtl`;
            }

            if (records.length === 0) {
                marketTableBody.innerHTML = `
                    <tr>
                        <td colspan="9" style="text-align: center; padding: 30px; color: var(--text-secondary);">
                            No APMC mandi records matched your filter criteria in Krishi Marata Vahini.
                        </td>
                    </tr>
                `;
                return;
            }

            marketTableBody.innerHTML = "";
            const isKn = (window.KrishiTranslations && window.KrishiTranslations.getCurrentLang() === "kn");
            records.forEach(r => {
                const tr = document.createElement("tr");
                tr.dataset.commodity = r.commodity;
                tr.dataset.district = r.district;

                let trendPill = `<span class="trend-pill stable"><span>—</span><span>${isKn ? 'ಸ್ಥಿರ' : 'Stable'} (0.0%)</span></span>`;
                if (r.trend === "up") {
                    trendPill = `<span class="trend-pill up"><span>▲</span><span>${r.trend_change} (${isKn ? 'ಏರಿಕೆ' : 'Up'})</span></span>`;
                } else if (r.trend === "down") {
                    trendPill = `<span class="trend-pill down"><span>▼</span><span>${r.trend_change} (${isKn ? 'ಇಳಿಕೆ' : 'Down'})</span></span>`;
                }

                const commTitle = isKn
                    ? `<strong>${r.commodity_kannada}</strong> <div style="font-size: 11.5px; color: var(--text-secondary);">${r.commodity} • ${r.variety}</div>`
                    : `<strong>${r.commodity}</strong> <div style="font-size: 11.5px; color: var(--text-secondary);">${r.commodity_kannada} • ${r.variety}</div>`;

                const distTitle = isKn
                    ? `<strong>${r.market}</strong> <div style="font-size: 11.5px; color: var(--text-secondary);">${r.district} ಜಿಲ್ಲೆ</div>`
                    : `<strong>${r.market}</strong> <div style="font-size: 11.5px; color: var(--text-secondary);">${r.district} Dist</div>`;

                const btnAskText = isKn ? "🎙️ AI ಗೆ ಕೇಳಿ" : "🎙️ Ask AI";

                tr.innerHTML = `
                    <td>${commTitle}</td>
                    <td>${distTitle}</td>
                    <td><strong>${r.arrivals_qtl.toLocaleString('en-IN')}</strong></td>
                    <td style="color: #64748b; font-weight: 600;">₹${r.min_price.toLocaleString('en-IN')}</td>
                    <td style="color: #64748b; font-weight: 600;">₹${r.max_price.toLocaleString('en-IN')}</td>
                    <td>
                        <strong style="color: var(--brand-primary); font-size: 14.5px;">₹${r.modal_price.toLocaleString('en-IN')}</strong>
                    </td>
                    <td style="font-size: 12px; color: var(--text-secondary);">₹${r.msp_price.toLocaleString('en-IN')}</td>
                    <td>${trendPill}</td>
                    <td>
                        <button type="button" class="btn btn-secondary btn-sm btn-ask-price-bot" 
                                data-crop="${r.commodity}" 
                                data-crop-kn="${r.commodity_kannada}" 
                                data-mandi="${r.market}"
                                title="Ask Krishankura Voice Assistant about ${r.commodity} in ${r.market}">
                            ${btnAskText}
                        </button>
                    </td>
                `;

                tr.style.cursor = "pointer";
                tr.title = `Click to view 7-day and 1-month price trend for ${r.commodity} at ${r.market}`;
                tr.addEventListener("click", (e) => {
                    if (e.target.closest(".btn-ask-price-bot")) return;
                    loadMarketTrendAnalytics(r.commodity, r.market, currentTrendPeriod);
                    const analyticsCard = document.querySelector(".market-analytics-card");
                    if (analyticsCard) analyticsCard.scrollIntoView({ behavior: "smooth", block: "start" });
                });

                // Voice integration click handler
                const btnAsk = tr.querySelector(".btn-ask-price-bot");
                if (btnAsk) {
                    btnAsk.addEventListener("click", () => {
                        const promptText = `${r.market} ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ${r.commodity_kannada} ಬೆಳೆಗೆ ಕನಿಷ್ಠ, ಗರಿಷ್ಠ ಮತ್ತು ಮಾದರಿ ದರ ಎಷ್ಟು? (What are the Min, Max and Modal prices of ${r.commodity} in ${r.market}?)`;
                        navigateToPage("page-chatbot");

                        const inputChat = document.getElementById("inputUserChat");
                        const btnSend = document.getElementById("btnSendChat");
                        if (inputChat) {
                            inputChat.value = promptText;
                            if (btnSend) setTimeout(() => btnSend.click(), 300);
                        }
                    });
                }

                marketTableBody.appendChild(tr);
            });

        } catch (err) {
            console.error("Failed to load Krishi Marata Vahini data:", err);
            marketTableBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; padding: 20px; color: var(--market-down);">
                        Failed to load Krishi Marata Vahini prices: ${err.message}
                    </td>
                </tr>
            `;
        }
    }

    if (marketCommodityFilter) marketCommodityFilter.addEventListener("change", loadKrishiMarataVahiniPrices);
    if (marketDistrictFilter) marketDistrictFilter.addEventListener("change", loadKrishiMarataVahiniPrices);
    if (marketSearchInput) {
        let searchTimeout = null;
        marketSearchInput.addEventListener("input", () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(loadKrishiMarataVahiniPrices, 250);
        });
    }

    if (btnCalculateMandiCost && mandiYieldInput && mandiCostDisplay) {
        btnCalculateMandiCost.addEventListener("click", () => {
            const yieldQtl = parseFloat(mandiYieldInput.value) || 0;
            // Benchmark rate: ₹25 per quintal for farm-gate to local APMC mandi loading & transport
            const transportRate = 25.0;
            const totalCost = yieldQtl * transportRate;
            mandiCostDisplay.textContent = `Est. Transport: ₹${Math.round(totalCost).toLocaleString("en-IN")}`;
        });
    }

    // =========================================================================
    // 5. FARM GEOLOCATION, DISTRICT SELECTOR & GPS
    // =========================================================================
    const inputFarmerName = document.getElementById("inputFarmerName");
    const inputFarmerPhone = document.getElementById("inputFarmerPhone");
    const selectState = document.getElementById("selectState");
    const selectDistrict = document.getElementById("selectDistrict");
    const inputLat = document.getElementById("inputLat");
    const inputLon = document.getElementById("inputLon");
    const inputAcres = document.getElementById("inputAcres");
    const inputIrrigation = document.getElementById("inputIrrigation");
    const selectPlantingMonth = document.getElementById("selectPlantingMonth");
    const selectFarmingGoal = document.getElementById("selectFarmingGoal");

    const btnDetectLocation = document.getElementById("btnDetectLocation");
    const btnAnalyzeFarm = document.getElementById("btnAnalyzeFarm");
    const btnReloadProfile = document.getElementById("btnReloadProfile");
    const locationAlert = document.getElementById("locationAlert");

    // Farm Geolocation Collapsible Card & Dropdown Elements
    const cardFarmGeolocation = document.getElementById("cardFarmGeolocation");
    const geoCardHeader = document.getElementById("geoCardHeader");
    const btnToggleGeoDropdown = document.getElementById("btnToggleGeoDropdown");
    const toggleGeoText = document.getElementById("toggleGeoText");
    const toggleGeoChevron = document.getElementById("toggleGeoChevron");
    const headerArrowIndicator = document.getElementById("headerArrowIndicator");
    const pillArrow = document.getElementById("pillArrow");
    const selectFarmPresetDropdown = document.getElementById("selectFarmPresetDropdown");
    const btnSummaryEdit = document.getElementById("btnSummaryEdit");
    const selectSoilType = document.getElementById("selectSoilType");
    const summaryDistrict = document.getElementById("summaryDistrict");
    const summarySoilType = document.getElementById("summarySoilType");
    const summaryFarmerName = document.getElementById("summaryFarmerName");
    const summaryState = document.getElementById("summaryState");
    const summaryCoords = document.getElementById("summaryCoords");
    const summaryAcres = document.getElementById("summaryAcres");
    const summaryIrrigation = document.getElementById("summaryIrrigation");

    // Stored Profile Card Elements
    const storedProfileCard = document.getElementById("storedProfileCard");
    const dbRecordIdBadge = document.getElementById("dbRecordIdBadge");
    const storedFarmerName = document.getElementById("storedFarmerName");
    const storedFarmerPhone = document.getElementById("storedFarmerPhone");
    const storedRegion = document.getElementById("storedRegion");
    const storedCoords = document.getElementById("storedCoords");
    const storedAcresIrrigation = document.getElementById("storedAcresIrrigation");
    const storedTimestamp = document.getElementById("storedTimestamp");

    // Environmental Results Elements
    const envResultsGrid = document.getElementById("envResultsGrid");
    const locationEmptyPrompt = document.getElementById("locationEmptyPrompt");
    const resLocationSource = document.getElementById("resLocationSource");
    const resVillage = document.getElementById("resVillage");
    const resDistrict = document.getElementById("resDistrict");
    const resState = document.getElementById("resState");
    const resElevation = document.getElementById("resElevation");
    const resDisplayLocation = document.getElementById("resDisplayLocation");
    
    // Soil Profile Elements
    const resSoilType = document.getElementById("resSoilType");
    const resClayPct = document.getElementById("resClayPct");
    const resSandPct = document.getElementById("resSandPct");
    const resSiltPct = document.getElementById("resSiltPct");
    const barClay = document.getElementById("barClay");
    const barSand = document.getElementById("barSand");
    const barSilt = document.getElementById("barSilt");
    const resSoilPH = document.getElementById("resSoilPH");
    const resPHStatus = document.getElementById("resPHStatus");
    const resSOC = document.getElementById("resSOC");
    const resSOCStatus = document.getElementById("resSOCStatus");
    const resSoilTemp = document.getElementById("resSoilTemp");
    const resSoilMoist = document.getElementById("resSoilMoist");
    const resMoistStatus = document.getElementById("resMoistStatus");
    const resMoistAdvisory = document.getElementById("resMoistAdvisory");

    // Climate Analytics Elements
    const btnClimateForecast = document.getElementById("btnClimateForecast");
    const btnClimatePast = document.getElementById("btnClimatePast");
    const resCurrentTemp = document.getElementById("resCurrentTemp");
    const resCurrentHumidity = document.getElementById("resCurrentHumidity");
    const resCurrentWind = document.getElementById("resCurrentWind");
    const resCurrentPrecip = document.getElementById("resCurrentPrecip");
    const resCurrentCondition = document.getElementById("resCurrentCondition");
    const resClimateModeBadge = document.getElementById("resClimateModeBadge");
    const climateDailyGrid = document.getElementById("climateDailyGrid");
    const resAnnualRain = document.getElementById("resAnnualRain");

    // Section 5 Live Weather Cards Elements
    const weatherDisplayRain = document.getElementById("weatherDisplayRain");
    const weatherLiveRainRate = document.getElementById("weatherLiveRainRate");
    const weatherRainAdvisory = document.getElementById("weatherRainAdvisory");
    const weatherDisplayTempWindow = document.getElementById("weatherDisplayTempWindow");
    const weatherLiveTempSubtext = document.getElementById("weatherLiveTempSubtext");
    const weatherThermalAdvisory = document.getElementById("weatherThermalAdvisory");
    const weatherDisplayWind = document.getElementById("weatherDisplayWind");
    const weatherLiveSpraySafety = document.getElementById("weatherLiveSpraySafety");
    const weatherSprayAdvisory = document.getElementById("weatherSprayAdvisory");

    // Visual Agro-Weather Dashboard New Elements
    const weatherHeroLocationText = document.getElementById("weatherHeroLocationText");
    const weatherHeroArt = document.getElementById("weatherHeroArt");
    const weatherHeroFeelsLike = document.getElementById("weatherHeroFeelsLike");
    const weatherHeroHumidityTag = document.getElementById("weatherHeroHumidityTag");
    const weatherHeroWindTag = document.getElementById("weatherHeroWindTag");
    const weatherHeroSprayVal = document.getElementById("weatherHeroSprayVal");
    const weatherHeroFarmingImpact = document.getElementById("weatherHeroFarmingImpact");
    const btnWeatherAskAI = document.getElementById("btnWeatherAskAI");
    const rainIntensityActiveText = document.getElementById("rainIntensityActiveText");
    const rainIntensityGauge = document.getElementById("rainIntensityGauge");
    const rainfallBarChartGrid = document.getElementById("rainfallBarChartGrid");
    const weatherRainAdvisoryCardText = document.getElementById("weatherRainAdvisoryCardText");
    const tempRangeComparisonGrid = document.getElementById("tempRangeComparisonGrid");
    const weatherSoilMoistureBadge = document.getElementById("weatherSoilMoistureBadge");
    const weatherSoilMoistureVal = document.getElementById("weatherSoilMoistureVal");
    const weatherSoilMoistureAdvisory = document.getElementById("weatherSoilMoistureAdvisory");
    const actionStatusFieldOps = document.getElementById("actionStatusFieldOps");
    const actionDescFieldOps = document.getElementById("actionDescFieldOps");
    const actionStatusIrrigation = document.getElementById("actionStatusIrrigation");
    const actionDescIrrigation = document.getElementById("actionDescIrrigation");
    const actionStatusSpraying = document.getElementById("actionStatusSpraying");
    const actionDescSpraying = document.getElementById("actionDescSpraying");
    const actionStatusProtection = document.getElementById("actionStatusProtection");
    const actionDescProtection = document.getElementById("actionDescProtection");

    // Crop Recommendations Elements
    const cropRecsContainer = document.getElementById("cropRecsContainer");
    const recsCountBadge = document.getElementById("recsCountBadge");
    const recsSummaryBanner = document.getElementById("recsSummaryBanner");
    const cropCardsGrid = document.getElementById("cropCardsGrid");

    function showAlert(message, type = "info") {
        if (!locationAlert) return;
        locationAlert.className = `badge ${type}`;
        locationAlert.style.display = "block";
        locationAlert.style.padding = "10px 16px";
        locationAlert.style.borderRadius = "8px";
        locationAlert.style.fontSize = "13px";
        locationAlert.style.width = "100%";
        locationAlert.style.textAlign = "left";
        locationAlert.textContent = message;
    }

    // Populate Districts
    if (selectDistrict) {
        selectDistrict.innerHTML = '<option value="">-- Choose Karnataka District --</option>';
        Object.keys(KARNATAKA_DISTRICTS).sort().forEach(dist => {
            const opt = document.createElement("option");
            opt.value = dist;
            opt.textContent = dist;
            if (dist === "Mysuru") opt.selected = true;
            selectDistrict.appendChild(opt);
        });

        selectDistrict.addEventListener("change", (e) => {
            const dist = e.target.value;
            if (dist && KARNATAKA_DISTRICTS[dist]) {
                const coords = KARNATAKA_DISTRICTS[dist];
                inputLat.value = coords.lat.toFixed(4);
                inputLon.value = coords.lon.toFixed(4);
                appState.latitude = coords.lat;
                appState.longitude = coords.lon;
                appState.districtName = dist;
                showAlert(`📍 Set coordinates for ${dist}: ${coords.lat.toFixed(4)}°N, ${coords.lon.toFixed(4)}°E`, "info");
                updateGeoSummaryPill();
            }
        });
    }

    // =========================================================================
    // 5A. FARM LOCATION & SOIL PRESETS, COLLAPSIBLE ACCORDION
    // =========================================================================
    const FARM_PRESETS = {
        "saved": { district: "Mysuru", soil: "Clay loam", lat: 12.3356, lon: 76.6197 },
        "mysuru": { district: "Mysuru", soil: "Clay loam", lat: 12.3356, lon: 76.6197 },
        "dharwad": { district: "Dharwad", soil: "Deep Black Soil", lat: 15.4589, lon: 75.0078 },
        "davanagere": { district: "Davanagere", soil: "Red Sandy Loam", lat: 14.4644, lon: 75.9218 },
        "shivamogga": { district: "Shivamogga", soil: "Laterite", lat: 13.9299, lon: 75.5681 },
        "belagavi": { district: "Belagavi", soil: "Deep Black Soil", lat: 15.8497, lon: 74.4977 },
        "tumakuru": { district: "Tumakuru", soil: "Red Sandy Loam", lat: 13.3392, lon: 77.1017 },
        "ballari": { district: "Ballari", soil: "Deep Black Soil", lat: 15.1394, lon: 76.9214 },
        "mandya": { district: "Mandya", soil: "Alluvial", lat: 12.5229, lon: 76.8978 }
    };

    function updateGeoSummaryPill() {
        const dist = (selectDistrict && selectDistrict.value) || appState.districtName || "Mysuru";
        let soil = (selectSoilType && selectSoilType.value) || appState.soilType || "Clay Loam";
        if (soil === "Auto") soil = appState.soilType || "Clay Loam";

        if (summaryDistrict) summaryDistrict.textContent = dist;
        if (summarySoilType) summarySoilType.textContent = soil;
    }

    function toggleGeoDropdown(forceExpand) {
        if (!cardFarmGeolocation) return;
        const isCurrentlyCollapsed = cardFarmGeolocation.classList.contains("is-collapsed");
        const shouldCollapse = (typeof forceExpand === "boolean") ? !forceExpand : !isCurrentlyCollapsed;

        if (shouldCollapse) {
            cardFarmGeolocation.classList.add("is-collapsed");
            if (toggleGeoText) toggleGeoText.textContent = "Expand Data";
            if (toggleGeoChevron) toggleGeoChevron.textContent = "▼";
            if (headerArrowIndicator) headerArrowIndicator.textContent = "▼";
            if (pillArrow) pillArrow.textContent = "▼";
            if (btnSummaryEdit) btnSummaryEdit.title = "Click arrow mark to expand location and soil";
            if (btnToggleGeoDropdown) {
                btnToggleGeoDropdown.setAttribute("aria-expanded", "false");
                btnToggleGeoDropdown.title = "Click arrow mark to expand farm location and soil data";
            }
        } else {
            cardFarmGeolocation.classList.remove("is-collapsed");
            if (toggleGeoText) toggleGeoText.textContent = "Collapse Data";
            if (toggleGeoChevron) toggleGeoChevron.textContent = "▲";
            if (headerArrowIndicator) headerArrowIndicator.textContent = "▲";
            if (pillArrow) pillArrow.textContent = "▲";
            if (btnSummaryEdit) btnSummaryEdit.title = "Click arrow mark to collapse location and soil";
            if (btnToggleGeoDropdown) {
                btnToggleGeoDropdown.setAttribute("aria-expanded", "true");
                btnToggleGeoDropdown.title = "Click arrow mark to collapse farm location and soil data";
            }
        }
    }

    function applyFarmPreset(presetKey, shouldTriggerQuery = true) {
        const p = FARM_PRESETS[presetKey];
        if (!p) return;

        if (selectDistrict) selectDistrict.value = p.district;
        if (selectSoilType && p.soil) selectSoilType.value = p.soil;
        if (inputLat) inputLat.value = p.lat.toFixed(4);
        if (inputLon) inputLon.value = p.lon.toFixed(4);

        appState.districtName = p.district;
        appState.soilType = p.soil || "Clay loam";
        appState.latitude = p.lat;
        appState.longitude = p.lon;

        updateGeoSummaryPill();
        showAlert(`⚡ Applied Location & Soil preset: ${p.district} • ${p.soil}.`, "success");

        if (shouldTriggerQuery) {
            fetch(`/api/soil-and-climate?latitude=${p.lat}&longitude=${p.lon}`)
                .then(r => r.json())
                .then(sc => {
                    if (sc && sc.status === "success") {
                        renderEnvironmentalResults(sc);
                    }
                })
                .catch(err => console.warn("Failed to fetch soil & climate for preset:", err));
        }
    }

    // Expose Global Helper Functions for Navigation Dropdown
    window.openGeoDropdown = function() {
        toggleGeoDropdown(true);
        if (cardFarmGeolocation) {
            cardFarmGeolocation.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    window.scrollToSection = function(elementId) {
        const el = document.getElementById(elementId);
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    // Attach Event Listeners for Dropdown & Preset Controls
    if (btnToggleGeoDropdown) {
        btnToggleGeoDropdown.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleGeoDropdown();
        });
    }

    if (headerArrowIndicator) {
        headerArrowIndicator.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleGeoDropdown();
        });
    }

    if (btnSummaryEdit) {
        btnSummaryEdit.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleGeoDropdown();
        });
    }

    // Clicking header (outside select or buttons) toggles the accordion
    if (geoCardHeader) {
        geoCardHeader.addEventListener("click", (e) => {
            if (e.target.closest("#selectFarmPresetDropdown") || 
                e.target.closest(".dropdown-preset-wrapper") || 
                e.target.closest("#btnToggleGeoDropdown") || 
                e.target.closest("#btnSummaryEdit") ||
                e.target.closest("#headerArrowIndicator")) {
                return;
            }
            toggleGeoDropdown();
        });
    }

    if (selectFarmPresetDropdown) {
        selectFarmPresetDropdown.addEventListener("change", (e) => {
            const key = e.target.value;
            if (FARM_PRESETS[key]) {
                applyFarmPreset(key, true);
            }
        });
    }

    if (selectSoilType) {
        selectSoilType.addEventListener("change", (e) => {
            appState.soilType = e.target.value;
            updateGeoSummaryPill();
        });
    }

    // Live sync district changes to Active Summary Pill
    if (selectDistrict) {
        selectDistrict.addEventListener("change", updateGeoSummaryPill);
    }

    // Initialize summary pill & ensure card starts collapsed (hidden by default)
    updateGeoSummaryPill();
    toggleGeoDropdown(false);

    // Climate toggle state & daily cards renderer (Pictorial Agro-Dashboard)
    function renderClimateDailyCards(mode = "forecast") {
        if (!climateDailyGrid) return;
        const isForecast = mode === "forecast";
        const dailyList = isForecast ? (appState.climateForecast || []) : (appState.climatePast || []);

        const isKn = (window.KrishiTranslations && window.KrishiTranslations.getCurrentLang() === "kn");
        appState.currentClimateMode = mode;

        if (btnClimateForecast && btnClimatePast) {
            btnClimateForecast.classList.toggle("active", isForecast);
            btnClimatePast.classList.toggle("active", !isForecast);
        }
        if (resClimateModeBadge) {
            resClimateModeBadge.textContent = isKn
                ? (isForecast ? "ಸ್ಥಿತಿ: ಮುಂದಿನ ೭ ದಿನಗಳು (ಮುನ್ಸೂಚನೆ)" : "ಸ್ಥಿತಿ: ಹಿಂದಿನ ೭ ದಿನಗಳು (ದಾಖಲಾದ ಹವಾಮಾನ)")
                : (isForecast ? "Mode: Next 7 Days (Forecast)" : "Mode: Past 7 Days (Observed)");
            resClimateModeBadge.className = isForecast ? "badge success" : "badge info";
        }

        if (!dailyList.length) {
            climateDailyGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 24px; color: var(--text-muted); font-size: 13px;">
                    ${isKn ? 'ಈ ಸ್ಥಳಕ್ಕೆ ಹವಾಮಾನ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.' : `No ${isForecast ? 'forecast' : 'historical'} climate records available for this location.`}
                </div>
            `;
            if (rainfallBarChartGrid) {
                rainfallBarChartGrid.innerHTML = `<div class="chart-loading-placeholder">${isKn ? 'ಮಳೆ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ' : 'No rainfall records'}</div>`;
            }
            if (tempRangeComparisonGrid) {
                tempRangeComparisonGrid.innerHTML = `<div class="chart-loading-placeholder">${isKn ? 'ಉಷ್ಣಾಂಶ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ' : 'No temperature records'}</div>`;
            }
            return;
        }

        // 1. Render 7 Pictorial Daily Forecast Cards
        climateDailyGrid.innerHTML = "";
        dailyList.forEach((day) => {
            const card = document.createElement("div");
            const isToday = day.short_day === 'Today';
            card.className = `climate-day-card ${isToday ? 'today' : ''}`;
            const rainLabel = isForecast 
                ? `💧 ${day.rainfall_mm} mm (${day.rain_probability_pct || 0}%)`
                : `🌧️ ${day.rainfall_mm} mm ${isKn ? 'ದಾಖಲು' : 'obs'}`;

            const dayTitle = isToday ? (isKn ? 'ಇಂದು' : 'Today') : (isKn ? (day.day_name_kannada || day.day_name) : day.day_name);
            const dateStr = day.date ? new Date(day.date).toLocaleDateString(isKn ? 'kn-IN' : 'en-IN', { month: 'short', day: 'numeric' }) : '';
            const condTitle = (isKn && day.condition_kannada) ? day.condition_kannada : (day.condition || 'Fair');
            const advTitle = (isKn && day.advisory_kannada) ? day.advisory_kannada : (day.advisory || 'Normal field conditions.');

            card.innerHTML = `
                ${isToday ? `<span class="today-tag">${isKn ? 'ಇಂದು' : 'TODAY'}</span>` : ''}
                <div class="climate-day-title">${dayTitle}</div>
                <div class="climate-day-date">${dateStr}</div>
                <div class="climate-day-icon">${day.icon || '🌤️'}</div>
                <div class="climate-day-cond">${condTitle}</div>
                <div class="climate-day-temps">
                    <span class="temp-high">${day.max_temperature_c}°</span>
                    <span style="color: var(--text-muted); font-size: 11px;">/</span>
                    <span class="temp-low">${day.min_temperature_c}°</span>
                </div>
                <div class="climate-day-rain-badge">
                    ${rainLabel}
                </div>
                <div class="climate-day-advisory" title="${advTitle}">
                    ${advTitle.length > 44 ? advTitle.substring(0, 44) + '...' : advTitle}
                </div>
            `;
            climateDailyGrid.appendChild(card);
        });

        // 2. Render 7-Day Rainfall Bar Chart (Visual Intensity & Probabilities)
        if (rainfallBarChartGrid) {
            rainfallBarChartGrid.innerHTML = "";
            const rainValues = dailyList.map(d => Number(d.rainfall_mm) || 0);
            const maxRainInWeek = Math.max(...rainValues, 12.0); // Baseline at least 12mm so 0-5mm bars render gracefully

            dailyList.forEach((day) => {
                const rMm = Number(day.rainfall_mm) || 0;
                const pctHeight = Math.max(Math.min((rMm / maxRainInWeek) * 100, 100), 5); // At least 5% bar height for baseline visibility
                const isToday = day.short_day === 'Today';
                const dayCol = document.createElement("div");
                dayCol.className = `rain-bar-col ${isToday ? 'today' : ''}`;
                const probText = isForecast 
                    ? (day.rain_probability_pct !== undefined ? `${day.rain_probability_pct}%` : '0%') 
                    : (isKn ? 'ದಾಖಲು' : 'obs');
                const dayShort = isToday ? (isKn ? 'ಇಂದು' : 'Today') : (day.short_day || (day.day_name ? day.day_name.split(',')[0] : ''));

                dayCol.innerHTML = `
                    <span class="rain-bar-val">${rMm.toFixed(1)} mm</span>
                    <div class="rain-bar-fill" style="height: ${pctHeight.toFixed(0)}%;" title="${dayShort}: ${rMm} mm (${probText})"></div>
                    <span class="rain-bar-prob">💧 ${probText}</span>
                    <span class="rain-bar-day">${dayShort}</span>
                `;
                rainfallBarChartGrid.appendChild(dayCol);
            });
        }

        // 3. Update Rainfall Intensity Scale Gauge
        const curWeather = (appState.lastEnvData && appState.lastEnvData.climate && appState.lastEnvData.climate.current) 
            || (appState.lastEnvData && appState.lastEnvData.weather_summary) || {};
        const livePrecip = Number(curWeather.precipitation_rate_mmh) || 0;
        const total7dRain = Number(curWeather.forecast_7d_rainfall_mm) || dailyList.reduce((acc, d) => acc + (Number(d.rainfall_mm) || 0), 0);

        let intensityLevel = "none";
        let intensityLabel = isKn ? "ಮಳೆಯಿಲ್ಲ (೦ ಮಿ.ಮೀ)" : "No Active Rain (0 mm)";

        if (livePrecip > 5.0 || total7dRain > 45.0) {
            intensityLevel = "heavy";
            intensityLabel = isKn ? "ಭಾರೀ ಮಳೆಯ ಮುನ್ಸೂಚನೆ (> ೧೫ ಮಿ.ಮೀ)" : "Heavy Rainfall Expected (> 15 mm)";
        } else if (livePrecip > 1.0 || total7dRain > 15.0) {
            intensityLevel = "moderate";
            intensityLabel = isKn ? "ಮಧ್ಯಮ ಮಳೆ (೫–೧೫ ಮಿ.ಮೀ)" : "Moderate Rainfall (5–15 mm)";
        } else if (livePrecip > 0 || total7dRain > 0) {
            intensityLevel = "light";
            intensityLabel = isKn ? "ತೆಳು ತುಂತುರು ಮಳೆ (< ೫ ಮಿ.ಮೀ)" : "Light Showers (< 5 mm)";
        }

        if (rainIntensityActiveText) {
            rainIntensityActiveText.textContent = intensityLabel;
        }
        if (rainIntensityGauge) {
            rainIntensityGauge.querySelectorAll(".gauge-step").forEach((step) => {
                step.classList.toggle("active", step.dataset.level === intensityLevel);
            });
        }

        // 4. Render Common-Scale Horizontal Temperature Range Chart
        if (tempRangeComparisonGrid) {
            tempRangeComparisonGrid.innerHTML = "";
            const allMins = dailyList.map(d => Number(d.min_temperature_c)).filter(v => !isNaN(v));
            const allMaxs = dailyList.map(d => Number(d.max_temperature_c)).filter(v => !isNaN(v));
            let globalMin = allMins.length ? Math.floor(Math.min(...allMins)) : 18;
            let globalMax = allMaxs.length ? Math.ceil(Math.max(...allMaxs)) : 36;
            if (globalMax - globalMin < 8) {
                globalMin -= 2;
                globalMax += 2;
            }
            const tempSpan = globalMax - globalMin;

            dailyList.forEach((day) => {
                const minT = Number(day.min_temperature_c) || 20;
                const maxT = Number(day.max_temperature_c) || 30;
                const leftPct = Math.max(0, Math.min(95, ((minT - globalMin) / tempSpan) * 100));
                const widthPct = Math.max(8, Math.min(100 - leftPct, ((maxT - minT) / tempSpan) * 100));
                const isToday = day.short_day === 'Today';
                const dayLabel = isToday ? (isKn ? 'ಇಂದು' : 'Today') : (isKn ? (day.day_name_kannada || day.day_name) : day.day_name);

                const row = document.createElement("div");
                row.className = `temp-range-row ${isToday ? 'today' : ''}`;
                row.innerHTML = `
                    <div class="range-row-day">
                        <span>${day.icon || '🌤️'}</span> <span>${dayLabel}</span>
                    </div>
                    <div class="range-min-val">${minT.toFixed(1)}°</div>
                    <div class="range-track-bg">
                        <div class="range-bar-span" style="left: ${leftPct.toFixed(1)}%; width: ${widthPct.toFixed(1)}%;" title="${dayLabel}: ${minT}°C – ${maxT}°C"></div>
                    </div>
                    <div class="range-max-val">${maxT.toFixed(1)}°</div>
                `;
                tempRangeComparisonGrid.appendChild(row);
            });
        }

        // 5. Update Farm Weather Action Plan based on active dataset
        const windSpeed = Number(curWeather.wind_speed_kmh) || 10;
        const humidity = Number(curWeather.relative_humidity) || 60;

        // Field Operations Tile
        if (actionStatusFieldOps && actionDescFieldOps) {
            if (total7dRain > 45.0) {
                actionStatusFieldOps.textContent = isKn ? "ಎಚ್ಚರಿಕೆ / ಮುಂದೂಡಿ" : "Caution / Delay";
                actionStatusFieldOps.className = "badge warning";
                actionDescFieldOps.textContent = isKn 
                    ? "ಭಾರೀ ಮಳೆಯಿಂದ ಮಣ್ಣು ಜವುಗಾಗುವ ಸಾಧ್ಯತೆ ಇದೆ. ಟ್ರ್ಯಾಕ್ಟರ್ ಉಳುಮೆ ಮತ್ತು ಮಣ್ಣು ಸಿದ್ಧತೆಯನ್ನು ಮಳೆಗೂ ಮುನ್ನವೇ ಪೂರ್ಣಗೊಳಿಸಿ."
                    : "Heavy rainfall will cause soil slushiness. Complete tractor plowing and mechanical harrowing before field saturation.";
            } else {
                actionStatusFieldOps.textContent = isKn ? "ಸೂಕ್ತ ದಿನ" : "Favorable";
                actionStatusFieldOps.className = "badge success";
                actionDescFieldOps.textContent = isKn
                    ? "ಉಳುಮೆ, ಕಳೆ ಕೀಳುವಿಕೆ ಮತ್ತು ಬಿತ್ತನೆ ಮಡಿ ಸಿದ್ಧತೆಗೆ ಹೊಲದ ಮಣ್ಣು ಪ್ರಶಸ್ತವಾಗಿದೆ."
                    : "Ground conditions suitable for secondary tillage, weeding, and mechanical inter-cultivation.";
            }
        }

        // Irrigation Scheduling Tile
        if (actionStatusIrrigation && actionDescIrrigation) {
            if (total7dRain > 20.0) {
                actionStatusIrrigation.textContent = isKn ? "ನೀರಾವರಿ ನಿಲ್ಲಿಸಿ" : "Pause Irrigation";
                actionStatusIrrigation.className = "badge warning";
                actionDescIrrigation.textContent = isKn
                    ? `ಮುಂದಿನ ದಿನಗಳಲ್ಲಿ ಸಾಕಷ್ಟು ಮಳೆ (${total7dRain.toFixed(1)} ಮಿ.ಮೀ) ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ. ಅಂತರ್ಜಲ ಉಳಿಸಲು ನೀರಾವರಿ ಮುಂದೂಡಿ.`
                    : `Sufficient rain (${total7dRain.toFixed(1)} mm) forecast. Hold borewell / drip cycles to avoid root waterlogging.`;
            } else {
                actionStatusIrrigation.textContent = isKn ? "ಸಾಮಾನ್ಯ ನೀರಾವರಿ" : "Maintain Schedule";
                actionStatusIrrigation.className = "badge success";
                actionDescIrrigation.textContent = isKn
                    ? "ಮಳೆಯಿಲ್ಲದ ಕಾರಣ ಬೆಳೆಗಳಿಗೆ ಎಂದಿನಂತೆ ಹನಿ ನೀರಾವರಿ ಅಥವಾ ಕಾಲುವೆ ನೀರು ಒದಗಿಸಿ."
                    : "Dry spell expected. Maintain regular drip or furrow irrigation to sustain soil moisture.";
            }
        }

        // Foliar Spray Window Tile
        if (actionStatusSpraying && actionDescSpraying) {
            const isSpraySafe = (curWeather.spray_safe !== undefined) ? curWeather.spray_safe : (windSpeed < 15 && livePrecip === 0);
            if (isSpraySafe) {
                actionStatusSpraying.textContent = isKn ? "ಪ್ರಶಸ್ತ ಸಮಯ (೭-೧೦ AM)" : "Open Window (7-10 AM)";
                actionStatusSpraying.className = "badge success";
                actionDescSpraying.textContent = isKn
                    ? "ಸೌಮ್ಯ ಗಾಳಿ ಮತ್ತು ಒಣ ವಾತಾವರಣವಿದೆ. ಮುಂಜಾನೆ ಪೋಷಕಾಂಶ ಅಥವಾ ಜೈವಿಕ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಿ."
                    : "Calm morning breeze (< 15 km/h) and no rain. Ideal window for foliar nutrition and bio-sprays.";
            } else {
                actionStatusSpraying.textContent = isKn ? "ಸಿಂಪರಣೆ ಬೇಡ" : "Hold Spraying";
                actionStatusSpraying.className = "badge danger";
                actionDescSpraying.textContent = isKn
                    ? "ಹೆಚ್ಚಿನ ಗಾಳಿಯ ವೇಗ ಅಥವಾ ಮಳೆಯ ಕಾರಣ ಸಿಂಪರಣೆ ಔಷಧ ವ್ಯರ್ಥವಾಗಬಹುದು."
                    : "High wind or impending showers. Risk of pesticide drift and chemical wash-off.";
            }
        }

        // Crop Protection / Disease Alert Tile
        if (actionStatusProtection && actionDescProtection) {
            if (humidity > 70 || total7dRain > 30) {
                actionStatusProtection.textContent = isKn ? "ಶಿಲೀಂಧ್ರ ನಿಗಾ" : "Fungal Watch";
                actionStatusProtection.className = "badge info";
                actionDescProtection.textContent = isKn
                    ? "ಹೆಚ್ಚಿನ ತೇವಾಂಶ ಮತ್ತು ಮೋಡ ಕವಿದ ವಾತಾವರಣವು ಶಿಲೀಂಧ್ರ ರೋಗಗಳಿಗೆ ಕಾರಣವಾಗಬಹುದು. ಎಲೆಗಳ ಕೆಳಭಾಗವನ್ನು ಪರಿಶೀಲಿಸಿ."
                    : "Elevated humidity and damp canopy promote foliar fungal blight and rust. Scout lower leaf surfaces regularly.";
            } else {
                actionStatusProtection.textContent = isKn ? "ಕಡಿಮೆ ಅಪಾಯ" : "Low Risk";
                actionStatusProtection.className = "badge success";
                actionDescProtection.textContent = isKn
                    ? "ಹವಾಮಾನ ಶುಷ್ಕವಾಗಿದ್ದು ರೋಗಗಳ ಹಾವಳಿ ಕಡಿಮೆ. ನಿಯಮಿತ ಬೆಳೆ ನಿಗಾ ಮುಂದುವರಿಸಿ."
                    : "Dry conditions minimize foliar pathogen proliferation. Continue routine crop scouting.";
            }
        }
    }

    if (btnClimateForecast) {
        btnClimateForecast.addEventListener("click", () => renderClimateDailyCards("forecast"));
    }
    if (btnClimatePast) {
        btnClimatePast.addEventListener("click", () => renderClimateDailyCards("past"));
    }

    if (btnWeatherAskAI) {
        btnWeatherAskAI.addEventListener("click", () => {
            const isKn = (window.KrishiTranslations && window.KrishiTranslations.getCurrentLang() === "kn");
            const promptText = isKn
                ? "ನನ್ನ ಜಮೀನಿನ ಇಂದಿನ ಹವಾಮಾನ, ಮುಂದಿನ ೭ ದಿನಗಳ ಮಳೆ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಕೃಷಿ ಸಿಂಪರಣಾ ಸಲಹೆಗಳ ಬಗ್ಗೆ ವಿವರವಾಗಿ ತಿಳಿಸಿ."
                : "Give me an agricultural weather briefing: what is today's forecast, the 7-day rainfall outlook, and the best spraying window for my crops?";
            navigateToPage("page-chatbot");
            const inputChat = document.getElementById("inputUserChat");
            const btnSend = document.getElementById("btnSendChat");
            if (inputChat) {
                inputChat.value = promptText;
                if (btnSend) setTimeout(() => btnSend.click(), 250);
            }
        });
    }

    // Detect Real Live Location (Browser GPS with automatic IP Geolocation Fallback)
    async function acquireRealLocation() {
        showAlert("🛰️ Querying device GPS sensors for high-accuracy live coordinates...", "info");
        if (btnDetectLocation) {
            btnDetectLocation.disabled = true;
            btnDetectLocation.textContent = "⏳ Detecting Location...";
        }

        let lat = null, lon = null, locSource = "GPS";

        const tryBrowserGPS = () => {
            return new Promise((resolve) => {
                if (!navigator.geolocation) return resolve(null);
                navigator.geolocation.getCurrentPosition(
                    (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude, source: "🛰️ Device GPS (WGS84)" }),
                    (err) => {
                        console.warn("Browser GPS unavailable or denied:", err.message);
                        resolve(null);
                    },
                    { timeout: 7000, enableHighAccuracy: true }
                );
            });
        };

        const gpsResult = await tryBrowserGPS();
        if (gpsResult) {
            lat = gpsResult.lat;
            lon = gpsResult.lon;
            locSource = gpsResult.source;
        } else {
            // Automatic fallback to high-reliability IP Geolocation
            showAlert("📡 Browser GPS unavailable. Querying network IP geolocation...", "info");
            try {
                const ipRes = await fetch("/api/detect-ip-location");
                if (ipRes.ok) {
                    const ipData = await ipRes.json();
                    if (ipData.latitude && ipData.longitude) {
                        lat = ipData.latitude;
                        lon = ipData.longitude;
                        locSource = "🌐 Network IP Geolocation";
                    }
                }
            } catch (e) {
                console.warn("IP Geolocation fallback failed:", e);
            }
        }

        if (btnDetectLocation) {
            btnDetectLocation.disabled = false;
            btnDetectLocation.textContent = "🛰️ Detect Live Location";
        }

        if (lat !== null && lon !== null) {
            inputLat.value = lat.toFixed(4);
            inputLon.value = lon.toFixed(4);
            appState.latitude = lat;
            appState.longitude = lon;
            showAlert(`✅ Real Location Acquired (${locSource}): ${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E. Querying Earth Engine & Open-Meteo...`, "success");

            // Query live soil profile & climate analytics immediately
            try {
                const scRes = await fetch(`/api/soil-and-climate?latitude=${lat}&longitude=${lon}`);
                if (scRes.ok) {
                    const scData = await scRes.json();
                    if (scData.soil) scData.soil.source_badge = locSource;
                    renderEnvironmentalResults(scData);

                    // Auto-select district dropdown if matched
                    const distName = (scData.administrative && scData.administrative.district) ? scData.administrative.district.toLowerCase() : "";
                    if (distName && selectDistrict) {
                        for (let opt of selectDistrict.options) {
                            if (opt.value && distName.includes(opt.value.toLowerCase())) {
                                selectDistrict.value = opt.value;
                                appState.districtName = opt.value;
                                break;
                            }
                        }
                    }
                }
            } catch (scErr) {
                console.error("Failed to query soil and climate:", scErr);
            }
        } else {
            showAlert("⚠️ Could not detect automatic location. Please choose your district from the dropdown.", "warning");
        }
    }

    if (btnDetectLocation) {
        btnDetectLocation.addEventListener("click", acquireRealLocation);
    }

    // Render Environmental Results (Earth Engine Soil & Open-Meteo Climate)
    function renderEnvironmentalResults(envData) {
        if (!envData) return;
        appState.lastEnvData = envData;
        const isKn = (window.KrishiTranslations && window.KrishiTranslations.getCurrentLang() === "kn");
        if (locationEmptyPrompt) locationEmptyPrompt.style.display = "none";
        if (envResultsGrid) envResultsGrid.style.display = "block";

        // 1. Administrative & Elevation
        const admin = envData.administrative || {};
        if (resVillage) resVillage.textContent = admin.village || admin.subdistrict || "-";
        if (resDistrict) resDistrict.textContent = isKn ? (window.KrishiTranslations ? window.KrishiTranslations.translateDistrict(admin.district || appState.districtName, "kn") : (admin.district || appState.districtName)) : (admin.district || appState.districtName || "-");
        if (resState) resState.textContent = isKn ? "ಕರ್ನಾಟಕ" : (admin.state || appState.stateName || "Karnataka");
        if (resDisplayLocation) resDisplayLocation.textContent = admin.display_name || `${admin.district || ''}, Karnataka`;
        
        const elevation = (envData.climate && envData.climate.elevation_m !== undefined) 
            ? envData.climate.elevation_m 
            : (envData.raw_environment ? envData.raw_environment.elevation_m : null);
        if (resElevation) resElevation.textContent = elevation !== null ? `${elevation} ${isKn ? 'ಮೀಟರ್' : 'm'}` : "620 m";
        if (resLocationSource) resLocationSource.textContent = envData.soil && envData.soil.source_badge ? envData.soil.source_badge : (isKn ? "🛰️ ಜಿಪಿಎಸ್ ದೃಢೀಕೃತ" : "🛰️ GPS Verified");

        // 2. Google Earth Engine & Soil Profile
        const soil = envData.soil || {};
        const soilType = isKn 
            ? (soil.soil_type_kannada || (window.KrishiTranslations && window.KrishiTranslations.SOIL_TEXTURE_MAP[soil.soil_type]) || "ಜೇಡಿ ಗೋಡು ಮಣ್ಣು")
            : (soil.soil_type || soil.texture_class || "Clay loam");
        appState.soilType = soilType;

        if (resSoilType) resSoilType.textContent = soilType;
        
        const clayPct = soil.clay_percentage !== undefined ? soil.clay_percentage : 30.0;
        const sandPct = soil.sand_percentage !== undefined ? soil.sand_percentage : 45.0;
        const siltPct = soil.silt_percentage !== undefined ? soil.silt_percentage : 25.0;

        if (resClayPct) resClayPct.textContent = `${clayPct}%`;
        if (resSandPct) resSandPct.textContent = `${sandPct}%`;
        if (resSiltPct) resSiltPct.textContent = `${siltPct}%`;

        if (barClay) barClay.style.width = `${clayPct}%`;
        if (barSand) barSand.style.width = `${sandPct}%`;
        if (barSilt) barSilt.style.width = `${siltPct}%`;

        if (resSoilPH) resSoilPH.textContent = soil.soil_ph !== undefined ? soil.soil_ph : "6.8";
        if (resPHStatus) resPHStatus.textContent = isKn ? (soil.ph_status_kannada || soil.ph_status) : (soil.ph_status || "Optimal / Neutral");
        if (resSOC) resSOC.textContent = soil.organic_carbon_g_kg !== undefined ? `${soil.organic_carbon_g_kg} g/kg` : "18.5 g/kg";
        if (resSOCStatus) resSOCStatus.textContent = isKn ? (soil.organic_carbon_status_kannada || soil.organic_carbon_status) : (soil.organic_carbon_status || "High Fertility");
        if (resSoilTemp) resSoilTemp.textContent = soil.live_soil_temperature_c !== undefined ? `${soil.live_soil_temperature_c}°C` : "23.5°C";
        if (resSoilMoist) resSoilMoist.textContent = soil.live_soil_moisture_pct !== undefined ? `${soil.live_soil_moisture_pct}%` : "18.0%";
        if (resMoistStatus) resMoistStatus.textContent = isKn ? (soil.live_moisture_status_kannada || soil.live_moisture_status) : (soil.live_moisture_status || "Optimal Root Zone");
        if (resMoistAdvisory) resMoistAdvisory.textContent = isKn ? (soil.live_moisture_advisory_kannada || soil.live_moisture_advisory) : (soil.live_moisture_advisory || "Soil moisture and temperature are actively tracked from OpenLandMap (Earth Engine 250m) and Open-Meteo land surface reanalysis.");

        // 3. Open-Meteo Climate Analytics (Past & Future)
        const climate = envData.climate || {};
        const curWeather = climate.current || envData.weather_summary || {};
        appState.weatherSummary = envData.weather_summary || {};

        const condLabel = isKn 
            ? (curWeather.condition_kannada || (curWeather.condition && window.KrishiTranslations ? window.KrishiTranslations.WEATHER_COND_MAP[curWeather.condition] : null) || 'ಸಾಧಾರಣ ವಾತಾವರಣ') 
            : (curWeather.condition || 'Fair');
        const condIcon = (curWeather.icon && curWeather.icon.length <= 4) ? curWeather.icon : '🌤️';
        const precipVal = curWeather.precipitation_rate_mmh !== undefined ? curWeather.precipitation_rate_mmh : 0.0;

        if (resCurrentTemp) resCurrentTemp.textContent = `${curWeather.temperature_c || 28}°C`;
        if (resCurrentHumidity) resCurrentHumidity.textContent = `${curWeather.relative_humidity || 60}%`;
        if (resCurrentWind) resCurrentWind.textContent = isKn ? `${curWeather.wind_speed_kmh || 12} ಕಿ.ಮೀ/ಗಂ` : `${curWeather.wind_speed_kmh || 12} km/h`;
        if (resCurrentPrecip) resCurrentPrecip.textContent = `${precipVal} mm/h`;
        if (resCurrentCondition) resCurrentCondition.textContent = `${condIcon} ${condLabel}`;

        const annualRain = climate.historical_annual_rainfall_mm !== undefined 
            ? climate.historical_annual_rainfall_mm 
            : (envData.raw_environment && envData.raw_environment.historical_rainfall ? envData.raw_environment.historical_rainfall.average_annual_rainfall_mm : null);
        if (resAnnualRain) resAnnualRain.textContent = annualRain !== null ? annualRain : "850";

        // Store past and forecast records for tab switching
        appState.climatePast = climate.past_7_days || (envData.raw_environment ? envData.raw_environment.past_7_days : []);
        appState.climateForecast = climate.forecast_7_days || (envData.raw_environment ? envData.raw_environment.forecast_7_days_list : []);

        // Render forecast cards by default
        renderClimateDailyCards(appState.currentClimateMode || "forecast");

        // 4. Section 5: Live Weather & Agro-Meteorological Intelligence
        const forecast7dRain = (curWeather.forecast_7d_rainfall_mm !== undefined) 
            ? curWeather.forecast_7d_rainfall_mm 
            : (envData.weather_summary && envData.weather_summary.forecast_next_7_days_rain_mm !== undefined ? envData.weather_summary.forecast_next_7_days_rain_mm : 0.0);

        if (weatherDisplayRain) weatherDisplayRain.textContent = `${forecast7dRain} mm`;
        if (weatherLiveRainRate) {
            weatherLiveRainRate.textContent = isKn 
                ? (curWeather.rain_rate_subtext_kn || (precipVal > 0 ? `ಪ್ರಸ್ತುತ: ${precipVal} ಮಿ.ಮೀ/ಗಂ • ಮಳೆ ಸುರಿಯುತ್ತಿದೆ` : "ಪ್ರಸ್ತುತ: ೦.೦ ಮಿ.ಮೀ/ಗಂ • ಮಳೆಯಿಲ್ಲ"))
                : (curWeather.rain_rate_subtext_en || (precipVal > 0 ? `Live: ${precipVal} mm/h • Rain in progress` : "Live: 0.0 mm/h • No active rainfall"));
        }
        if (weatherRainAdvisory) {
            weatherRainAdvisory.textContent = isKn
                ? (curWeather.monsoon_advisory_kn || (envData.weather_summary && envData.weather_summary.monsoon_advisory_kn) || "ಮುಂದಿನ ೭ ದಿನಗಳ ಮುಂಗಾರು ಮಳೆಯ ಮುನ್ಸೂಚನೆ ಲಭ್ಯವಿದೆ.")
                : (curWeather.monsoon_advisory_en || (envData.weather_summary && envData.weather_summary.monsoon_advisory_en) || "Monsoon status: Normal onset expected across Southern Peninsula.");
        }

        // Card 2: Temperature Range & Diurnal Window
        const tempWindow = curWeather.diurnal_window 
            || (envData.weather_summary && envData.weather_summary.today_temp_window)
            || (curWeather.today_min_temp_c && curWeather.today_max_temp_c ? `${curWeather.today_min_temp_c}°C – ${curWeather.today_max_temp_c}°C` : `${curWeather.temperature_c || 24}°C`);
        if (weatherDisplayTempWindow) weatherDisplayTempWindow.textContent = tempWindow;
        if (weatherLiveTempSubtext) {
            weatherLiveTempSubtext.textContent = isKn
                ? (curWeather.temp_subtext_kn || `ಪ್ರಸ್ತುತ: ${curWeather.temperature_c || 24}°C`)
                : (curWeather.temp_subtext_en || `Live: ${curWeather.temperature_c || 24}°C (Feels like ${curWeather.apparent_temperature_c || curWeather.temperature_c || 24}°C)`);
        }
        if (weatherThermalAdvisory) {
            weatherThermalAdvisory.textContent = isKn
                ? (curWeather.thermal_advisory_kn || (envData.weather_summary && envData.weather_summary.thermal_advisory_kn) || `ಬೆಳೆ ಬೆಳವಣಿಗೆಗೆ ಸೂಕ್ತ ತಾಪಮಾನ ಮತ್ತು ತೇವಾಂಶ ಲಭ್ಯವಿದೆ.`)
                : (curWeather.thermal_advisory_en || (envData.weather_summary && envData.weather_summary.thermal_advisory_en) || `Relative Humidity: ${curWeather.relative_humidity || 60}% (Optimal vegetative growth window).`);
        }

        // Card 3: Wind Speed & Spraying Safety Advisory
        if (weatherDisplayWind) {
            weatherDisplayWind.textContent = isKn
                ? (curWeather.wind_display_kn || (envData.weather_summary && envData.weather_summary.wind_display_kn) || `${curWeather.wind_speed_kmh || 10} ಕಿ.ಮೀ/ಗಂ • ಮಂದ ಮಾರುತ`)
                : (curWeather.wind_display_en || (envData.weather_summary && envData.weather_summary.wind_display_en) || `${curWeather.wind_speed_kmh || 10} km/h • Light Breeze`);
        }
        if (weatherLiveSpraySafety) {
            const isSafe = (curWeather.spray_safe !== undefined) ? curWeather.spray_safe : (envData.weather_summary ? envData.weather_summary.spray_safe : true);
            weatherLiveSpraySafety.textContent = isKn
                ? (curWeather.spray_status_kn || (isSafe ? "ಸಿಂಪರಣೆಗೆ ಪ್ರಶಸ್ತ ಸಮಯ" : "ಸಿಂಪರಣೆಗೆ ಸೂಕ್ತವಲ್ಲ"))
                : (curWeather.spray_status_en || (isSafe ? "Safe for foliar nutrition & bio-spraying" : "Spraying Not Recommended"));
            weatherLiveSpraySafety.style.color = isSafe ? "var(--brand-primary)" : "var(--market-down)";
        }
        if (weatherSprayAdvisory) {
            weatherSprayAdvisory.textContent = isKn
                ? (curWeather.spray_advisory_kn || (envData.weather_summary && envData.weather_summary.spray_advisory_kn) || "ಮುಂಜಾನೆ (೭-೧೦) ಅಥವಾ ಸಂಜೆ (೪-೬) ವೇಳೆಯಲ್ಲಿ ಸಿಂಪರಣೆ ಕೈಗೊಳ್ಳಿ.")
                : (curWeather.spray_advisory_en || (envData.weather_summary && envData.weather_summary.spray_advisory_en) || "Safe conditions (gentle breeze, no rain). Avoid midday sun; recommend early morning (7-10 AM).");
        }

        // 5. Visual Hero & Pictorial Weather Advisories Elements Population
        if (weatherHeroLocationText) {
            const dist = admin.district || appState.districtName || 'Dharwad';
            const distKn = window.KrishiTranslations ? window.KrishiTranslations.translateDistrict(dist, "kn") : dist;
            weatherHeroLocationText.textContent = isKn ? `${distKn}, ಕರ್ನಾಟಕ` : `${dist}, Karnataka`;
        }
        if (weatherHeroArt) {
            weatherHeroArt.textContent = condIcon;
        }
        if (weatherHeroFeelsLike) {
            weatherHeroFeelsLike.textContent = `${curWeather.apparent_temperature_c !== undefined ? curWeather.apparent_temperature_c : (curWeather.temperature_c || 24)}°C`;
        }
        if (weatherHeroHumidityTag) {
            const rh = curWeather.relative_humidity || 60;
            weatherHeroHumidityTag.textContent = rh > 70 
                ? (isKn ? "ಅಧಿಕ ತೇವಾಂಶ" : "High Humidity") 
                : (rh < 40 ? (isKn ? "ಒಣ ಹವೆ" : "Dry Air") : (isKn ? "ಸೂಕ್ತ ವಾತಾವರಣ" : "Optimal Zone"));
        }
        if (weatherHeroWindTag) {
            weatherHeroWindTag.textContent = isKn 
                ? (curWeather.wind_scale_kannada || "ಸೌಮ್ಯ ಗಾಳಿ") 
                : (curWeather.wind_scale || "Gentle Breeze");
        }
        if (weatherHeroSprayVal) {
            const isSafe = (curWeather.spray_safe !== undefined) ? curWeather.spray_safe : true;
            weatherHeroSprayVal.textContent = isSafe 
                ? (isKn ? "ಪ್ರಶಸ್ತ" : "Optimal") 
                : (isKn ? "ಸೂಕ್ತವಲ್ಲ" : "Hold");
            weatherHeroSprayVal.style.color = isSafe ? "var(--brand-primary)" : "var(--market-down)";
        }
        if (weatherHeroFarmingImpact) {
            const impactEn = curWeather.advisory || "Optimal temperature and light breeze: Ideal for active field operations and foliar spraying.";
            const impactKn = curWeather.advisory_kannada || "ಬೆಳೆ ಬೆಳವಣಿಗೆಗೆ ಹಾಗೂ ಸಾಮಾನ್ಯ ಹೊಲದ ಕೆಲಸಗಳಿಗೆ ಸೂಕ್ತ ಹವಾಮಾನ.";
            weatherHeroFarmingImpact.textContent = isKn ? impactKn : impactEn;
        }

        // Pictorial Advisories: Rain & Drainage
        if (weatherRainAdvisoryCardText) {
            weatherRainAdvisoryCardText.textContent = isKn
                ? (curWeather.monsoon_advisory_kn || (envData.weather_summary && envData.weather_summary.monsoon_advisory_kn) || "ಮುಂದಿನ ೭ ದಿನಗಳ ಮಳೆ ಮುನ್ಸೂಚನೆ ಪರಿಶೀಲಿಸಿ, ಕಾಲುವೆ ಸಿದ್ಧಪಡಿಸಿ.")
                : (curWeather.monsoon_advisory_en || (envData.weather_summary && envData.weather_summary.monsoon_advisory_en) || "Review field drainage trenches to avoid waterlogging during forecasted showers.");
        }

        // Pictorial Advisories: Soil Moisture & Root Zone
        if (weatherSoilMoistureVal) {
            const moistPct = soil.live_soil_moisture_pct !== undefined ? soil.live_soil_moisture_pct : 35.0;
            weatherSoilMoistureVal.textContent = `${moistPct}% ${isKn ? 'ತೇವಾಂಶ (೦-೩೦ ಸೆಂ.ಮೀ)' : 'Moisture (0-30 cm)'}`;
        }
        if (weatherSoilMoistureBadge) {
            weatherSoilMoistureBadge.textContent = isKn 
                ? (soil.live_moisture_status_kannada || soil.live_moisture_status || "ಸೂಕ್ತ ತೇವಾಂಶ") 
                : (soil.live_moisture_status || "Optimal Root Zone");
        }
        if (weatherSoilMoistureAdvisory) {
            weatherSoilMoistureAdvisory.textContent = isKn 
                ? (soil.live_moisture_advisory_kannada || soil.live_moisture_advisory || "ಮಣ್ಣಿನಲ್ಲಿ ತೇವಾಂಶ ಸಮತೋಲನವಾಗಿದೆ. ಸಾವಯವ ಹೊದಿಕೆ ಬಳಸಿ.") 
                : (soil.live_moisture_advisory || "Adequate root zone soil moisture. Maintain organic surface mulch to conserve moisture.");
        }
    }

    // Helper: Map crop name to real photography asset
    function getCropImageUrl(name) {
        if (!name) return '/static/images/crops/paddy.jpg';
        const n = name.toLowerCase().trim();
        if (n.includes('jowar') || n.includes('sorghum') || n.includes('ಜೋಳ') || n.includes('jola')) return '/static/images/crops/jowar.jpg';
        if (n.includes('pearl') || n.includes('bajra') || (n.includes('millet') && !n.includes('finger')) || n.includes('ಸಜ್ಜೆ') || n.includes('sajje')) return '/static/images/crops/pearl_millet.jpg';
        if (n.includes('ragi') || n.includes('finger') || n.includes('ರಾಗಿ')) return '/static/images/crops/ragi.jpg';
        if (n.includes('red gram') || n.includes('tur') || n.includes('pigeon') || n.includes('arhar') || n.includes('ತೊಗರಿ') || n.includes('thogari')) return '/static/images/crops/red_gram.jpg';
        if (n.includes('green gram') || n.includes('moong') || n.includes('mung') || n.includes('ಹೆಸರು') || n.includes('hesaru')) return '/static/images/crops/green_gram.jpg';
        if (n.includes('groundnut') || n.includes('peanut') || n.includes('ಕಡಲೆಕಾಯಿ') || n.includes('kadalekayi')) return '/static/images/crops/groundnut.jpg';
        if (n.includes('paddy') || n.includes('rice') || n.includes('ಭತ್ತ') || n.includes('bhatta') || n.includes('ಅಕ್ಕಿ')) return '/static/images/crops/paddy.jpg';
        if (n.includes('maize') || n.includes('corn') || n.includes('ಮೆಕ್ಕೆಜೋಳ') || n.includes('mekkejola')) return '/static/images/crops/maize.jpg';
        if (n.includes('cotton') || n.includes('ಹತ್ತಿ') || n.includes('hatti')) return '/static/images/crops/cotton.jpg';
        if (n.includes('sugarcane') || n.includes('sugar') || n.includes('ಕಬ್ಬು') || n.includes('kabbu')) return '/static/images/crops/sugarcane.jpg';
        if (n.includes('bengal gram') || n.includes('chickpea') || n.includes('chana') || n.includes('ಕಡಲೆ') || n.includes('kadale')) return '/static/images/crops/bengal_gram.jpg';
        if (n.includes('black gram') || n.includes('urad') || n.includes('ಉದ್ದು') || n.includes('uddu')) return '/static/images/crops/black_gram.jpg';
        if (n.includes('soybean') || n.includes('soya') || n.includes('ಸೋಯಾ')) return '/static/images/crops/soybean.jpg';
        if (n.includes('chilli') || n.includes('chili') || n.includes('pepper') || n.includes('ಮೆಣಸಿನ') || n.includes('menasina')) return '/static/images/crops/chilli.jpg';
        if (n.includes('tomato') || n.includes('ಟೊಮೇಟೊ')) return '/static/images/crops/tomato.jpg';
        if (n.includes('onion') || n.includes('ಈರುಳ್ಳಿ') || n.includes('eerulli')) return '/static/images/crops/onion.jpg';
        if (n.includes('sunflower') || n.includes('ಸೂರ್ಯಕಾಂತಿ')) return '/static/images/crops/sunflower.jpg';
        if (n.includes('banana') || n.includes('ಬಾಳೆ') || n.includes('bale')) return '/static/images/crops/banana.jpg';
        if (n.includes('pomegranate') || n.includes('ದಾಳಿಂಬೆ') || n.includes('dalimbe')) return '/static/images/crops/pomegranate.jpg';
        if (n.includes('coffee') || n.includes('ಕಾಫಿ')) return '/static/images/crops/coffee.jpg';
        if (n.includes('arecanut') || n.includes('areca') || n.includes('betel') || n.includes('ಅಡಿಕೆ') || n.includes('adike')) return '/static/images/crops/arecanut.jpg';
        if (n.includes('wheat') || n.includes('ಗೋಧಿ') || n.includes('godhi')) return '/static/images/crops/wheat.jpg';
        if (n.includes('potato') || n.includes('ಆಲೂ') || n.includes('aloo')) return '/static/images/crops/potato.jpg';
        if (n.includes('turmeric') || n.includes('ಅರಿಶಿನ') || n.includes('arishina')) return '/static/images/crops/turmeric.jpg';
        if (n.includes('ginger') || n.includes('ಶುಂಠಿ') || n.includes('shunti')) return '/static/images/crops/ginger.jpg';
        return '/static/images/crops/paddy.jpg';
    }

    // Render Recommendations
    function renderCropRecommendations(recsData) {
        if (!recsData || !cropCardsGrid) return;
        appState.lastRecsData = recsData;
        const isKn = (window.KrishiTranslations && window.KrishiTranslations.getCurrentLang() === "kn");
        if (cropRecsContainer) cropRecsContainer.style.display = "block";

        const topRecs = recsData.top_recommendations || [];
        if (recsCountBadge) recsCountBadge.textContent = isKn ? `${topRecs.length} ಬೆಳೆಗಳ ಮೌಲ್ಯಮಾಪನ` : `${topRecs.length} Crops Evaluated`;

        if (recsSummaryBanner) {
            const summaryText = recsData.summary_advisory ||
                (isKn 
                    ? `ನಿಮ್ಮ ಜಮೀನಿನ ಮಣ್ಣಿನ ಗುಣ ಮತ್ತು ಹವಾಮಾನ ಸ್ಥಿತಿಯ ಆಧಾರದ ಮೇಲೆ, ಗರಿಷ್ಠ ಇಳುವರಿ ಮತ್ತು ಆದಾಯಕ್ಕಾಗಿ ${topRecs.length} ಬೆಳೆಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.`
                    : `Based on ${appState.soilType || 'Loam'} soil and temperature conditions, ${topRecs.length} crops have been ranked for optimal yield and profit.`);
            recsSummaryBanner.innerHTML = `
                <div style="font-weight: 700; color: var(--brand-primary); margin-bottom: 4px;">🌿 ${isKn ? 'ಕೃಷಿ ಸಲಹೆ ಸಾರಾಂಶ' : 'Agronomic Advisory Summary'}</div>
                <div style="font-size: 13.5px; color: var(--text-primary); line-height: 1.5;">${summaryText}</div>
            `;
        }

        cropCardsGrid.innerHTML = "";
        topRecs.forEach((item, idx) => {
            const cropName = item.crop || item.crop_name || "Crop";
            const kannadaName = item.kannada_name || "";
            const suitabilityScore = item.suitability_score !== undefined ? `${item.suitability_score}%` : "90%";
            const season = item.season || "Kharif";
            const seasonLabel = isKn 
                ? (season === "Kharif" ? "ಮುಂಗಾರು ಹಂಗಾಮು" : season === "Rabi" ? "ಹಿಂಗಾರು ಹಂಗಾಮು" : "ಬೇಸಿಗೆ ಹಂಗಾಮು") 
                : `${season} Season`;
            const waterLabel = isKn 
                ? (item.water_requirement ? (item.water_requirement.includes("Low") ? "ಕಡಿಮೆ ನೀರು" : item.water_requirement.includes("High") ? "ಹೆಚ್ಚು ನೀರು" : "ಮಧ್ಯಮ ನೀರು") : "ಮಧ್ಯಮ ನೀರು")
                : `${item.water_requirement || 'Medium'} Water`;
            const estCost = item.estimated_cost_per_acre ? `₹${item.estimated_cost_per_acre.toLocaleString('en-IN')}` : "₹25,000";
            const estProfit = item.projected_net_profit_per_acre ? `₹${item.projected_net_profit_per_acre.toLocaleString('en-IN')}` : "₹45,000";
            const reasons = item.suitability_reasons || item.reasons || ["Optimal soil compatibility", "Adequate rainfall window"];

            const cardTitle = isKn 
                ? `${kannadaName || cropName} <span style="font-size: 13px; font-weight: normal; color: var(--text-secondary);">(${cropName})</span>`
                : `${cropName} ${kannadaName ? `(${kannadaName})` : ''}`;

            const cropImgUrl = getCropImageUrl(cropName);

            // Clean duration
            const rawDuration = String(item.duration_days || '100-120');
            const cleanDuration = rawDuration.replace(/\s*days\s*/gi, '').replace(/\s*ದಿನಗಳು\s*/gi, '').replace(/\s*ದಿನ\s*/gi, '').trim();

            // Fit summary: take top 2 reasons and join cleanly with a bullet, max 100 chars
            let fitSummary = "";
            if (Array.isArray(reasons) && reasons.length > 0) {
                fitSummary = reasons.slice(0, 2).join(' • ');
            } else if (typeof reasons === 'string' && reasons.trim()) {
                fitSummary = reasons;
            } else {
                fitSummary = isKn ? "ಸ್ಥಳೀಯ ಮಣ್ಣಿನ ತೇವಾಂಶ ಮತ್ತು ಹವಾಮಾನಕ್ಕೆ ಸೂಕ್ತ" : "Optimal soil compatibility and rainfall window";
            }

            const card = document.createElement("div");
            card.className = "crop-card";
            card.innerHTML = `
                <div class="crop-card-image-wrap">
                    <img src="${cropImgUrl}" alt="${cropName}" class="crop-card-img" loading="lazy" onerror="this.onerror=null; this.src='/static/images/crops/paddy.jpg';">
                    <div class="crop-img-gradient"></div>
                    <div class="crop-img-top-badges">
                        <span class="crop-season-pill">🌾 ${seasonLabel}</span>
                        <span class="crop-score-pill">★ ${suitabilityScore} ${isKn ? 'ಸೂಕ್ತತೆ' : 'Match'}</span>
                    </div>
                    <div class="crop-img-bottom-badges">
                        <span class="crop-water-pill">💧 ${waterLabel}</span>
                    </div>
                </div>

                <div class="crop-card-content">
                    <div class="crop-header-area">
                        <h4 class="crop-card-title">${cardTitle}</h4>
                        <div class="crop-card-botanical">${item.botanical_name || 'Standard Agro Variety'}</div>
                    </div>

                    <!-- 3 Visual KPI Metric Tiles instead of text bullets -->
                    <div class="crop-stat-tiles">
                        <div class="crop-stat-tile profit-tile" title="${isKn ? 'ನಿರೀಕ್ಷಿತ ನಿವ್ವಳ ಲಾಭ' : 'Target Net Profit per Acre'}">
                            <span class="stat-lbl">${isKn ? 'ನಿವ್ವಳ ಲಾಭ' : 'Net Profit'}</span>
                            <span class="stat-val profit-val">${estProfit}</span>
                            <span class="stat-sub">/ ${isKn ? 'ಎಕರೆ' : 'acre'}</span>
                        </div>
                        <div class="crop-stat-tile cost-tile" title="${isKn ? 'ಅಂದಾಜು ಕೃಷಿ ವೆಚ್ಚ' : 'Estimated Cost per Acre'}">
                            <span class="stat-lbl">${isKn ? 'ವೆಚ್ಚ' : 'Est. Cost'}</span>
                            <span class="stat-val">${estCost}</span>
                            <span class="stat-sub">/ ${isKn ? 'ಎಕರೆ' : 'acre'}</span>
                        </div>
                        <div class="crop-stat-tile duration-tile" title="${isKn ? 'ಬೆಳೆಯ ಒಟ್ಟು ಅವಧಿ' : 'Crop Duration'}">
                            <span class="stat-lbl">${isKn ? 'ಅವಧಿ' : 'Duration'}</span>
                            <span class="stat-val">${cleanDuration}</span>
                            <span class="stat-sub">${isKn ? 'ದಿನಗಳು' : 'days'}</span>
                        </div>
                    </div>

                    <!-- Concise 1-sentence Farming Fit Highlight -->
                    <div class="crop-fit-strip">
                        <span class="fit-sparkle">🌱</span>
                        <span class="fit-text"><strong>${isKn ? 'ಸೂಕ್ತತೆ: ' : 'Fit: '}</strong>${fitSummary}</span>
                    </div>

                    <div class="crop-card-actions">
                        <button class="btn btn-secondary btn-sm btn-ask-bot crop-ai-btn" data-crop="${cropName}">
                            🎙️ ${isKn ? `${kannadaName || cropName} ಬಗ್ಗೆ AI ಧ್ವನಿ ಸಲಹೆ` : `Ask Voice AI about ${cropName}`}
                        </button>
                    </div>
                </div>
            `;

            // Action 1: Ask Bot
            const askBtn = card.querySelector(".btn-ask-bot");
            if (askBtn) {
                askBtn.addEventListener("click", () => {
                    const promptText = `ನನ್ನ ಹೊಲದಲ್ಲಿ ${kannadaName || cropName} ಬೆಳೆಯಲು ಬಿತ್ತನೆ ಕಾಲ, ಗೊಬ್ಬರ ಮತ್ತು ನೀರಿನ ನಿರ್ವಹಣೆ ಹೇಗೆ ಮಾಡಬೇಕು? (How to manage sowing, fertilizer, and irrigation for ${cropName}?)`;
                    navigateToPage("page-chatbot");

                    const inputChat = document.getElementById("inputUserChat");
                    const btnSend = document.getElementById("btnSendChat");
                    if (inputChat) {
                        inputChat.value = promptText;
                        if (btnSend) setTimeout(() => btnSend.click(), 250);
                    }
                });
            }

            // Action 2: View Calendar
            const calBtn = card.querySelector(".btn-view-calendar");
            if (calBtn) {
                calBtn.addEventListener("click", () => {
                    const btnSubnavLifecycle = document.getElementById("btnSubnavLifecycle");
                    if (btnSubnavLifecycle) btnSubnavLifecycle.click();

                    const cropSelect = document.getElementById("selectLifecycleCrop");
                    if (cropSelect) {
                        let exists = Array.from(cropSelect.options).some(o => o.value.toLowerCase() === cropName.toLowerCase());
                        if (!exists) {
                            const opt = document.createElement("option");
                            opt.value = cropName;
                            opt.textContent = `🌱 ${cropName}`;
                            cropSelect.appendChild(opt);
                        }
                        cropSelect.value = cropName;
                    }
                    if (typeof window.loadCropLifecycle === "function") {
                        window.loadCropLifecycle(cropName, appState.acres || 2.0);
                    }
                    navigateToPage("page-guidance");
                });
            }

            cropCardsGrid.appendChild(card);
        });
    }

    // Re-render weather, crops, and government schemes whenever interface language changes (English <-> Kannada)
    window.addEventListener("krishimitra:languageChanged", (evt) => {
        if (appState.lastEnvData) {
            renderEnvironmentalResults(appState.lastEnvData);
        }
        if (appState.lastRecsData) {
            renderCropRecommendations(appState.lastRecsData);
        }
        const activePill = document.querySelector("#schemesCategoryPills .pill-btn.active");
        const activeCat = activePill ? (activePill.dataset.category || "all") : "all";
        const query = schemesSearchInput ? schemesSearchInput.value : "";
        loadGovernmentSchemes(activeCat, query);
    });

    // Render Stored Profile Card
    function renderStoredProfileCard(profile) {
        if (!profile || !storedProfileCard) return;
        storedProfileCard.style.display = "block";
        if (dbRecordIdBadge) dbRecordIdBadge.textContent = `Record ID: #${profile.id || 1}`;
        if (storedFarmerName) storedFarmerName.textContent = profile.full_name || "Farmer";
        if (storedFarmerPhone) storedFarmerPhone.textContent = profile.phone_number || "Not provided";
        if (storedRegion) storedRegion.textContent = `${profile.district || 'Dharwad'}, ${profile.state || 'Karnataka'}`;
        if (storedCoords) storedCoords.textContent = `${Number(profile.latitude).toFixed(4)}°N, ${Number(profile.longitude).toFixed(4)}°E`;
        if (storedAcresIrrigation) storedAcresIrrigation.textContent = `${profile.acres || 2.0} Acres (${profile.irrigation || 'Borewell'})`;
        if (storedTimestamp) storedTimestamp.textContent = profile.updated_at ? new Date(profile.updated_at).toLocaleString('en-IN') : "Active Session";
        if (headerFarmerName) headerFarmerName.textContent = profile.full_name || "Farmer Profile";
    }

    // Load Persisted Profile & Live Weather
    async function loadPersistedProfile(showAlertBanner = false) {
        try {
            const res = await fetch("/api/farm-profile");
            if (res.ok) {
                const data = await res.json();
                if (data.status === "success" && data.profile) {
                    const p = data.profile;
                    appState.farmerName = p.full_name || "Farmer";
                    appState.farmerPhone = p.phone_number || "9876543210";
                    appState.districtName = p.district || "Dharwad";
                    appState.stateName = p.state || "Karnataka";
                    appState.latitude = p.latitude || 15.4589;
                    appState.longitude = p.longitude || 75.0078;
                    appState.acres = p.acres || 2.0;
                    appState.irrigation = p.irrigation || "Borewell / Irrigated";

                    if (inputFarmerName) inputFarmerName.value = appState.farmerName;
                    if (inputFarmerPhone) inputFarmerPhone.value = appState.farmerPhone;
                    if (selectState) selectState.value = appState.stateName;
                    if (selectDistrict) selectDistrict.value = appState.districtName;
                    if (inputLat) inputLat.value = appState.latitude;
                    if (inputLon) inputLon.value = appState.longitude;
                    if (inputAcres) inputAcres.value = appState.acres;
                    if (inputIrrigation) inputIrrigation.value = appState.irrigation;

                    updateGeoSummaryPill();
                    renderStoredProfileCard(p);
                    if (p.environmental_data) {
                        renderEnvironmentalResults(p.environmental_data);
                    } else {
                        // Query live Open-Meteo weather and soil for stored coordinates
                        fetch(`/api/soil-and-climate?latitude=${appState.latitude}&longitude=${appState.longitude}`)
                            .then(r => r.json())
                            .then(sc => { if (sc.status === "success") renderEnvironmentalResults(sc); })
                            .catch(err => console.warn("Live weather query error:", err));
                    }
                    if (showAlertBanner) {
                        showAlert(`✅ Successfully loaded profile for ${p.full_name} (${p.district}).`, "success");
                    }
                    return;
                }
            }
            // Fallback: If no profile stored yet, query live Open-Meteo weather for default coordinates
            const defLat = appState.latitude || 15.4589;
            const defLon = appState.longitude || 75.0078;
            fetch(`/api/soil-and-climate?latitude=${defLat}&longitude=${defLon}`)
                .then(r => r.json())
                .then(sc => { if (sc.status === "success") renderEnvironmentalResults(sc); })
                .catch(err => console.warn("Live weather default query error:", err));
        } catch (err) {
            console.warn("Could not load farm profile:", err);
            // Even on error, fetch live weather for default coordinates
            const defLat = appState.latitude || 15.4589;
            const defLon = appState.longitude || 75.0078;
            fetch(`/api/soil-and-climate?latitude=${defLat}&longitude=${defLon}`)
                .then(r => r.json())
                .then(sc => { if (sc.status === "success") renderEnvironmentalResults(sc); })
                .catch(e => console.warn(e));
        }
    }

    if (btnReloadProfile) {
        btnReloadProfile.addEventListener("click", () => loadPersistedProfile(true));
    }

    // Save & Analyze Farm Location
    if (btnAnalyzeFarm) {
        btnAnalyzeFarm.addEventListener("click", async () => {
            const lat = parseFloat(inputLat.value);
            const lon = parseFloat(inputLon.value);
            const acres = parseFloat(inputAcres.value);
            const irrigation = inputIrrigation.value;
            const farmerName = inputFarmerName.value.trim() || "Farmer";
            const farmerPhone = inputFarmerPhone.value.trim() || "";
            const stateName = selectState.value;
            const districtName = selectDistrict.value || "Dharwad";
            const plantingMonth = selectPlantingMonth ? selectPlantingMonth.value : "June";
            const farmingGoal = selectFarmingGoal ? selectFarmingGoal.value : "Maximize Net Profit";
            const sessionId = localStorage.getItem("krishimitra_chat_session_id") || "farmer_session_default";

            if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
                showAlert("Please enter valid Latitude (-90 to 90) and Longitude (-180 to 180).", "danger");
                return;
            }

            if (isNaN(acres) || acres <= 0) {
                showAlert("Cultivable Area must be a positive number of acres.", "danger");
                return;
            }

            btnAnalyzeFarm.disabled = true;
            btnAnalyzeFarm.textContent = "⏳ Analyzing Location & Soil...";
            showAlert("🛰️ Querying Earth Engine (soil), Open-Meteo (climate) & AI Recommendation Engine...", "info");

            try {
                const recsPayload = {
                    session_id: sessionId,
                    latitude: lat,
                    longitude: lon,
                    acres: acres,
                    irrigation: irrigation,
                    district: districtName,
                    state: stateName,
                    planting_month: plantingMonth,
                    farming_goal: farmingGoal
                };

                const recsResponse = await fetch("/api/crop-recommendations", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(recsPayload)
                });

                if (!recsResponse.ok) {
                    const errData = await recsResponse.json().catch(() => ({}));
                    throw new Error(errData.error || `HTTP ${recsResponse.status}`);
                }

                const recsData = await recsResponse.json();
                const envData = recsData.environmental || {};

                renderEnvironmentalResults(envData);
                renderCropRecommendations(recsData);

                // Persist Profile with Location & Soil
                const chosenSoil = (selectSoilType && selectSoilType.value !== "Auto")
                    ? selectSoilType.value
                    : (envData.soil ? envData.soil.soil_type : "Clay loam");

                const profilePayload = {
                    full_name: farmerName,
                    phone_number: farmerPhone,
                    state: stateName,
                    district: districtName,
                    latitude: lat,
                    longitude: lon,
                    acres: acres,
                    irrigation: irrigation,
                    soil_type: chosenSoil,
                    weather_summary: envData.weather_summary || null,
                    environmental_data: envData
                };

                const saveRes = await fetch("/api/farm-profile", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(profilePayload)
                });

                if (saveRes.ok) {
                    const savedData = await saveRes.json();
                    renderStoredProfileCard(savedData.profile);
                    updateGeoSummaryPill();
                    showAlert("✅ Farm location & soil analyzed and profile persisted to SQLite database!", "success");
                }

                btnAnalyzeFarm.disabled = false;
                btnAnalyzeFarm.textContent = "🌾 Get AI Crop Recommendations for this Location & Soil";

                // Refresh Schemes based on updated location
                loadGovernmentSchemes("all");
            } catch (err) {
                btnAnalyzeFarm.disabled = false;
                btnAnalyzeFarm.textContent = "🌾 Get AI Crop Recommendations for this Location & Soil";
                showAlert(`❌ Analysis failed: ${err.message}`, "danger");
            }
        });
    }

    // =========================================================================
    // 6. 11-PHASE FARMING CALENDAR, LIFECYCLE & BUDGET
    // =========================================================================
    const calSubnavBtns = document.querySelectorAll(".cal-subnav-btn");
    const calSubtabContents = document.querySelectorAll(".cal-subtab-content");

    window.switchCalSubtab = function(targetSubtabId) {
        calSubtabContents.forEach(c => c.style.display = "none");
        calSubnavBtns.forEach(b => b.classList.remove("active"));

        const targetContent = document.getElementById(targetSubtabId);
        const targetBtn = document.querySelector(`.cal-subnav-btn[data-subtab="${targetSubtabId}"]`);

        if (targetContent) targetContent.style.display = "block";
        if (targetBtn) targetBtn.classList.add("active");
    };

    calSubnavBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const subtab = btn.dataset.subtab;
            if (subtab) window.switchCalSubtab(subtab);
        });
    });

    // Calendar Season Filter
    const seasonFilterPills = document.querySelectorAll("#seasonFilterPills .pill-btn");
    seasonFilterPills.forEach(pill => {
        pill.addEventListener("click", () => {
            seasonFilterPills.forEach(p => p.classList.remove("active"));
            pill.classList.add("active");

            const filter = pill.dataset.filter;
            const monthCards = document.querySelectorAll("#calendarMonthsGrid .month-card");

            monthCards.forEach(card => {
                if (filter === "all") {
                    card.style.display = "block";
                } else {
                    const pills = card.querySelectorAll(`.crop-pill`);
                    let match = false;
                    pills.forEach(p => {
                        if (p.textContent.toLowerCase().includes(filter.toLowerCase())) match = true;
                    });
                    card.style.display = match ? "block" : "none";
                }
            });
        });
    });

    // Load Lifecycle Implementation
    window.loadCropLifecycle = async function(cropName, acres = 2.0, plantingDate = "") {
        const summaryBanner = document.getElementById("lifecycleSummaryBanner");
        const stagesContainer = document.getElementById("lifecycleStagesContainer");
        if (!stagesContainer) return;

        stagesContainer.innerHTML = `
            <div style="text-align: center; padding: 30px; color: var(--text-secondary);">
                <p>Loading 11-phase farming schedule for ${cropName} (${acres} acres)...</p>
            </div>
        `;

        try {
            let url = `/api/calendar?crop=${encodeURIComponent(cropName)}&acres=${acres}`;
            if (plantingDate) {
                url = `/api/crop-plan?crop=${encodeURIComponent(cropName)}&acres=${acres}&planting_date=${plantingDate}`;
            }

            const res = await fetch(url);
            if (!res.ok) throw new Error(`Server returned ${res.status}`);
            const data = await res.json();

            if (summaryBanner) {
                summaryBanner.style.display = "flex";
                summaryBanner.style.justifyContent = "space-between";
                summaryBanner.style.alignItems = "center";
                summaryBanner.style.flexWrap = "wrap";
                summaryBanner.style.gap = "12px";
                summaryBanner.style.background = "var(--bg-soft-green)";
                summaryBanner.style.border = "1px solid var(--border-color)";
                summaryBanner.style.borderRadius = "var(--radius-md)";
                summaryBanner.style.padding = "16px 20px";

                const rawCost = data.lifecycle_task_total || data.total_crop_cost || (data.cost_per_acre ? data.cost_per_acre * acres : null);
                const totalCost = rawCost ? `₹${Number(rawCost).toLocaleString('en-IN')}` : "Dynamic";
                summaryBanner.innerHTML = `
                    <div>
                        <h3 style="font-size: 17px; color: var(--brand-primary); font-weight: 800;">
                            🌾 ${data.name || cropName} Cultivation Schedule
                        </h3>
                        <p style="font-size: 12.5px; color: var(--text-secondary); margin-top: 2px;">
                            ${data.tips || "Package of practices with 11 standardized cultivation stages and itemized operational costs."}
                        </p>
                    </div>
                    <div style="display: flex; gap: 14px; align-items: center; flex-wrap: wrap;">
                        <span class="badge success">Duration: ${data.duration_days || 100} Days</span>
                        <span class="badge info">Water: ${data.water_need || 'Medium'}</span>
                        <span class="badge gold" style="font-size: 13px; font-weight: 800;">Est. Cost: ${totalCost}</span>
                    </div>
                `;
            }

            stagesContainer.innerHTML = "";
            const stages = data.stages || {};
            const stageKeys = Object.keys(stages);

            if (stageKeys.length === 0) {
                stagesContainer.innerHTML = `<div class="empty-state">No scheduled stages found for ${cropName}.</div>`;
                return;
            }

            stageKeys.sort((a, b) => (stages[a].stage_number || 99) - (stages[b].stage_number || 99));

            stageKeys.forEach((key, idx) => {
                const stage = stages[key];
                const stageNum = stage.stage_number || (idx + 1);
                const stageName = stage.stage_name || key.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
                const tasks = stage.tasks || [];
                const stageCost = stage.stage_cost !== undefined ? `₹${Number(stage.stage_cost).toLocaleString('en-IN')}` : null;

                const stageCard = document.createElement("div");
                stageCard.style.background = "#FFFFFF";
                stageCard.style.border = "1px solid var(--border-color)";
                stageCard.style.borderRadius = "var(--radius-md)";
                stageCard.style.padding = "16px 20px";
                stageCard.style.marginBottom = "14px";
                stageCard.style.boxShadow = "var(--shadow-subtle)";

                let tasksHtml = "";
                tasks.forEach(t => {
                    const taskName = t.task_name || "Field Operation";
                    const timing = t.timing || (t.day_range ? `Days ${t.day_range[0]} - ${t.day_range[1]}` : "Stage Operation");
                    const taskCost = t.estimated_cost ? `₹${Number(t.estimated_cost.task_total || 0).toLocaleString('en-IN')}` : "";

                    tasksHtml += `
                        <div style="padding: 10px 0; border-top: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
                            <div>
                                <strong style="font-size: 13.5px; color: var(--text-primary);">${taskName}</strong>
                                <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">${t.purpose || timing}</div>
                            </div>
                            ${taskCost ? `<span class="badge info" style="font-weight: 700;">${taskCost}</span>` : ''}
                        </div>
                    `;
                });

                stageCard.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <h4 style="font-size: 15px; color: var(--brand-primary); font-weight: 800;">
                            Stage #${stageNum}: ${stageName}
                        </h4>
                        ${stageCost ? `<span class="badge gold" style="font-weight: 700;">Subtotal: ${stageCost}</span>` : ''}
                    </div>
                    <div>${tasksHtml}</div>
                `;

                stagesContainer.appendChild(stageCard);
            });
        } catch (err) {
            stagesContainer.innerHTML = `<div class="badge danger">Could not load lifecycle: ${err.message}</div>`;
        }
    };

    // Load Lifecycle Button
    const btnLoadLifecycle = document.getElementById("btnLoadLifecycle");
    if (btnLoadLifecycle) {
        btnLoadLifecycle.addEventListener("click", () => {
            const crop = document.getElementById("selectLifecycleCrop")?.value || "Maize";
            const acres = parseFloat(document.getElementById("inputLifecycleAcres")?.value || "2.0") || 2.0;
            const pDate = document.getElementById("inputPlantingDate")?.value || "";
            window.loadCropLifecycle(crop, acres, pDate);
        });
    }

    // Day-Specific Task Finder
    const btnFindTodayTasks = document.getElementById("btnFindTodayTasks");
    const todayTasksResults = document.getElementById("todayTasksResults");
    if (btnFindTodayTasks && todayTasksResults) {
        btnFindTodayTasks.addEventListener("click", async () => {
            const crop = document.getElementById("selectTodayCrop")?.value || "Maize";
            const day = parseInt(document.getElementById("inputCropDay")?.value || "25", 10);
            const acres = parseFloat(document.getElementById("inputTodayAcres")?.value || "2.0") || 2.0;

            todayTasksResults.innerHTML = `<p style="color: var(--text-secondary);">Querying tasks for Day ${day}...</p>`;

            try {
                const res = await fetch(`/api/today-tasks?crop=${encodeURIComponent(crop)}&day=${day}&acres=${acres}`);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                const tasks = data.tasks || [];

                if (tasks.length === 0) {
                    todayTasksResults.innerHTML = `
                        <div class="card" style="background: var(--bg-soft-green); text-align: center; padding: 24px;">
                            <strong>No high-priority field operations scheduled specifically on Day ${day}.</strong>
                            <p style="font-size: 13px; color: var(--text-secondary); margin-top: 6px;">Maintain routine field scouting, moisture monitoring, and pest traps.</p>
                        </div>
                    `;
                    return;
                }

                let html = `
                    <div class="card" style="border-left: 5px solid var(--brand-primary);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                            <h3 style="font-size: 16px; color: var(--brand-primary); font-weight: 800;">
                                📋 ${tasks.length} Operations for ${crop} (Day ${day})
                            </h3>
                            <span class="badge success">Daily Total: ₹${(data.daily_total || 0).toLocaleString('en-IN')}</span>
                        </div>
                `;

                tasks.forEach(t => {
                    html += `
                        <div style="background: var(--bg-soft-green); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 14px; margin-bottom: 10px;">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                                <strong style="font-size: 14px; color: var(--text-primary);">${t.task_name}</strong>
                                <span class="badge info">${t.timing || 'Today'}</span>
                            </div>
                            <p style="font-size: 12.5px; color: var(--text-secondary); margin-top: 4px;">${t.purpose || ''}</p>
                            ${t.instructions ? `<div style="font-size: 12px; margin-top: 6px; color: var(--text-primary);">${t.instructions.join(' • ')}</div>` : ''}
                        </div>
                    `;
                });

                html += `</div>`;
                todayTasksResults.innerHTML = html;
            } catch (e) {
                todayTasksResults.innerHTML = `<div class="badge danger">Failed to fetch tasks: ${e.message}</div>`;
            }
        });
    }

    // Cultivation Budget Calculator
    const btnCalculateBudget = document.getElementById("btnCalculateBudget");
    const budgetResultsContainer = document.getElementById("budgetResultsContainer");
    if (btnCalculateBudget && budgetResultsContainer) {
        btnCalculateBudget.addEventListener("click", async () => {
            const crop = document.getElementById("selectBudgetCrop")?.value || "Maize";
            const acres = parseFloat(document.getElementById("inputBudgetAcres")?.value || "2.0") || 2.0;

            budgetResultsContainer.innerHTML = `<p style="color: var(--text-secondary);">Calculating itemized budget...</p>`;

            try {
                const res = await fetch(`/api/crop-budget?crop=${encodeURIComponent(crop)}&acres=${acres}`);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();

                const totalCost = data.total_cultivation_cost || data.total_cost || 0;
                const roi = data.roi_scenarios || {};
                const expected = roi.expected || {};

                budgetResultsContainer.innerHTML = `
                    <div class="card" style="border-left: 5px solid var(--brand-primary);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                            <div>
                                <h3 style="font-size: 17px; color: var(--brand-primary); font-weight: 800;">
                                    💰 Itemized Cultivation Budget for ${crop} (${acres} Acres)
                                </h3>
                                <p style="font-size: 12.5px; color: var(--text-secondary);">Verified CACP benchmark inputs, subsidized fertilizers & mandi charges.</p>
                            </div>
                            <span class="badge gold" style="font-size: 14px; font-weight: 800;">
                                Total Cost: ₹${Math.round(totalCost).toLocaleString('en-IN')}
                            </span>
                        </div>

                        <div class="stored-profile-grid" style="margin-bottom: 16px;">
                            <div>
                                <span class="label-text">Low Yield Scenario</span>
                                <strong style="color: var(--warning);">Net Profit: ₹${Math.round(roi.low ? roi.low.net_profit : 0).toLocaleString('en-IN')}</strong>
                            </div>
                            <div>
                                <span class="label-text">Expected Scenario (Target)</span>
                                <strong style="color: var(--market-up);">Net Profit: ₹${Math.round(expected.net_profit || 0).toLocaleString('en-IN')}</strong>
                            </div>
                            <div>
                                <span class="label-text">High Yield Scenario</span>
                                <strong style="color: var(--brand-primary);">Net Profit: ₹${Math.round(roi.high ? roi.high.net_profit : 0).toLocaleString('en-IN')}</strong>
                            </div>
                        </div>
                    </div>
                `;
            } catch (err) {
                budgetResultsContainer.innerHTML = `<div class="badge danger">Budget error: ${err.message}</div>`;
            }
        });
    }

    // =========================================================================
    // 7a. DOCUMENT VISUAL CARDS — SVG Illustrations for Required Documents
    // =========================================================================

    /**
     * Returns a visual document card HTML (SVG thumbnail + label) for a given
     * document name string. Matching is done via case-insensitive keyword scan.
     */
    function getDocVisualCard(docName) {
        const n = docName.toLowerCase();

        // ── Aadhaar Card ──────────────────────────────────────────────────────
        if (n.includes('aadhaar') || n.includes('aadhar') || n.includes('uid') || n.includes('uidai')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:linear-gradient(135deg,#ff9933 0%,#fff 40%,#138808 100%)">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#FFFFFF"/>
                  <rect width="80" height="8" rx="0" fill="#FF9933"/>
                  <rect y="46" width="80" height="8" rx="0" fill="#138808"/>
                  <rect x="6" y="10" width="20" height="20" rx="2" fill="#e8f4fd" stroke="#3b82f6" stroke-width="0.8"/>
                  <circle cx="16" cy="17" r="4" fill="#3b82f6" opacity="0.7"/>
                  <rect x="9" y="23" width="14" height="5" rx="1" fill="#3b82f6" opacity="0.5"/>
                  <rect x="30" y="11" width="28" height="2.5" rx="1" fill="#1e293b"/>
                  <rect x="30" y="16" width="20" height="2" rx="1" fill="#64748b"/>
                  <rect x="30" y="21" width="24" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="6" y="33" width="45" height="2" rx="1" fill="#1e293b"/>
                  <rect x="6" y="37" width="32" height="2" rx="1" fill="#64748b"/>
                  <circle cx="68" cy="20" r="7" fill="none" stroke="#138808" stroke-width="1.5"/>
                  <text x="68" y="24" text-anchor="middle" font-size="8" fill="#138808" font-weight="bold">आ</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Bank Passbook ─────────────────────────────────────────────────────
        if (n.includes('passbook') || n.includes('bank account') || n.includes('npci') || n.includes('bank') && (n.includes('acc') || n.includes('pass'))) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#f0f9ff">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#dbeafe"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF"/>
                  <rect x="2" y="2" width="76" height="14" rx="3" fill="#1d4ed8"/>
                  <text x="40" y="12" text-anchor="middle" font-size="7" fill="#FFFFFF" font-weight="bold">SAVINGS PASSBOOK</text>
                  <rect x="6" y="20" width="15" height="15" rx="2" fill="#dbeafe" stroke="#3b82f6" stroke-width="0.8"/>
                  <text x="13" y="31" text-anchor="middle" font-size="9" fill="#1d4ed8">🏦</text>
                  <rect x="25" y="21" width="30" height="2" rx="1" fill="#1e293b"/>
                  <rect x="25" y="25" width="22" height="1.5" rx="1" fill="#64748b"/>
                  <rect x="25" y="29" width="35" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="6" y="40" width="68" height="1" rx="0.5" fill="#e2e8f0"/>
                  <rect x="6" y="43" width="18" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="28" y="43" width="22" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="54" y="43" width="18" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="6" y="46" width="68" height="1" rx="0.5" fill="#e2e8f0"/>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── RTC / Pahani / Bhoomi ─────────────────────────────────────────────
        if (n.includes('rtc') || n.includes('pahani') || n.includes('bhoomi') || n.includes('podi') || n.includes('land record') || n.includes('khasra') || n.includes('khata')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#fefce8">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#fef9c3"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFBF0"/>
                  <rect x="2" y="2" width="76" height="10" rx="3" fill="#15803d"/>
                  <text x="40" y="9.5" text-anchor="middle" font-size="5.5" fill="#FFFFFF" font-weight="bold">ಕರ್ನಾಟಕ ಸರ್ಕಾರ • RTC ಪಹಣಿ</text>
                  <rect x="5" y="14" width="70" height="1" rx="0.5" fill="#d97706"/>
                  <rect x="5" y="17" width="12" height="8" rx="1" fill="#dcfce7" stroke="#16a34a" stroke-width="0.8"/>
                  <rect x="19" y="17" width="22" height="8" rx="1" fill="#dcfce7" stroke="#16a34a" stroke-width="0.8"/>
                  <rect x="43" y="17" width="16" height="8" rx="1" fill="#dcfce7" stroke="#16a34a" stroke-width="0.8"/>
                  <rect x="61" y="17" width="14" height="8" rx="1" fill="#dcfce7" stroke="#16a34a" stroke-width="0.8"/>
                  <text x="11" y="22" text-anchor="middle" font-size="4.5" fill="#166534">ಸರ್ವೇ</text>
                  <text x="30" y="22" text-anchor="middle" font-size="4.5" fill="#166534">ಮಾಲೀಕರು</text>
                  <text x="51" y="22" text-anchor="middle" font-size="4.5" fill="#166534">ವಿಸ್ತೀರ್ಣ</text>
                  <text x="68" y="22" text-anchor="middle" font-size="4.5" fill="#166534">ಬೆಳೆ</text>
                  <rect x="5" y="27" width="70" height="5" rx="1" fill="#FFFFF0" stroke="#d4d4aa" stroke-width="0.5"/>
                  <rect x="5" y="34" width="70" height="5" rx="1" fill="#FFFFF0" stroke="#d4d4aa" stroke-width="0.5"/>
                  <rect x="5" y="41" width="70" height="5" rx="1" fill="#FFFFF0" stroke="#d4d4aa" stroke-width="0.5"/>
                  <rect x="6" y="29" width="8" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="6" y="36" width="8" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="6" y="43" width="8" height="2" rx="1" fill="#94a3b8"/>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Land Ownership / Sale Deed / Mutation ─────────────────────────────
        if (n.includes('land') || n.includes('ownership') || n.includes('patta') || n.includes('mutation') || n.includes('sale deed') || n.includes('property') || n.includes('title')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#f0fdf4">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#dcfce7"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF"/>
                  <rect x="2" y="2" width="76" height="9" rx="3" fill="#166534"/>
                  <text x="40" y="8.5" text-anchor="middle" font-size="6" fill="#FFFFFF" font-weight="bold">LAND OWNERSHIP DEED</text>
                  <rect x="8" y="14" width="26" height="26" rx="2" fill="#f0fdf4" stroke="#16a34a" stroke-width="1"/>
                  <polygon points="21,16 27,24 21,32 15,24" fill="none" stroke="#16a34a" stroke-width="1.5"/>
                  <line x1="15" y1="24" x2="27" y2="24" stroke="#16a34a" stroke-width="0.8" stroke-dasharray="2,1"/>
                  <line x1="21" y1="18" x2="21" y2="30" stroke="#16a34a" stroke-width="0.8" stroke-dasharray="2,1"/>
                  <text x="21" y="43" text-anchor="middle" font-size="4" fill="#166534">Plot Map</text>
                  <rect x="38" y="13" width="35" height="2" rx="1" fill="#1e293b"/>
                  <rect x="38" y="17" width="28" height="1.5" rx="1" fill="#64748b"/>
                  <rect x="38" y="21" width="32" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="38" y="25" width="26" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="38" y="32" width="20" height="6" rx="2" fill="#dcfce7" stroke="#16a34a" stroke-width="0.8"/>
                  <text x="48" y="36.5" text-anchor="middle" font-size="5" fill="#166534">✓ Stamp</text>
                  <rect x="38" y="41" width="16" height="3" rx="1" fill="#64748b"/>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Sowing / Crop / Cultivation Certificate ───────────────────────────
        if (n.includes('sowing') || n.includes('crop') || n.includes('cultivation') || n.includes('kisan') && n.includes('cert') || n.includes('sowings')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#f0fdf4">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#d1fae5"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF" stroke="#a7f3d0" stroke-width="0.8"/>
                  <rect x="2" y="2" width="76" height="9" rx="3" fill="#065f46"/>
                  <text x="40" y="8.5" text-anchor="middle" font-size="5.5" fill="#FFFFFF" font-weight="bold">SOWING CERTIFICATE</text>
                  <circle cx="17" cy="28" r="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="1"/>
                  <text x="17" y="32" text-anchor="middle" font-size="14">🌱</text>
                  <rect x="32" y="14" width="40" height="2" rx="1" fill="#1e293b"/>
                  <rect x="32" y="18" width="30" height="1.5" rx="1" fill="#64748b"/>
                  <rect x="32" y="22" width="35" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="32" y="26" width="28" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="32" y="30" width="32" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="8" y="42" width="22" height="4" rx="1" fill="#f0fdf4" stroke="#16a34a" stroke-width="0.8"/>
                  <text x="19" y="45.5" text-anchor="middle" font-size="4" fill="#166534">Farmer Sign</text>
                  <rect x="50" y="42" width="22" height="4" rx="1" fill="#f0fdf4" stroke="#16a34a" stroke-width="0.8"/>
                  <text x="61" y="45.5" text-anchor="middle" font-size="4" fill="#166534">Officer Sign</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Income / Caste Certificate ────────────────────────────────────────
        if (n.includes('income') || n.includes('caste') || n.includes('category') || n.includes('sc/st') || n.includes('obc')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#faf5ff">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#ede9fe"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF"/>
                  <rect x="14" y="2" width="52" height="9" rx="3" fill="#7c3aed"/>
                  <text x="40" y="8.5" text-anchor="middle" font-size="5.5" fill="#FFFFFF" font-weight="bold">INCOME CERTIFICATE</text>
                  <circle cx="40" cy="24" r="8" fill="#ede9fe" stroke="#7c3aed" stroke-width="1"/>
                  <text x="40" y="28" text-anchor="middle" font-size="12">📜</text>
                  <rect x="8" y="36" width="64" height="1.5" rx="1" fill="#e2e8f0"/>
                  <rect x="8" y="40" width="40" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="8" y="44" width="28" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="56" y="38" width="16" height="8" rx="2" fill="#ede9fe" stroke="#7c3aed" stroke-width="0.8"/>
                  <text x="64" y="43.5" text-anchor="middle" font-size="4.5" fill="#7c3aed">Seal</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── PAN Card ──────────────────────────────────────────────────────────
        if (n.includes('pan') && (n.includes('card') || n.includes('number'))) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#fef9f0">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#FFF7E6"/>
                  <rect x="2" y="2" width="76" height="50" rx="4" fill="#FFFFFF" stroke="#d4a017" stroke-width="1"/>
                  <rect x="2" y="2" width="76" height="12" rx="4" fill="#0d3b9e"/>
                  <text x="40" y="11" text-anchor="middle" font-size="7" fill="#FFFFFF" font-weight="bold">INCOME TAX DEPT. — PAN</text>
                  <rect x="6" y="17" width="16" height="20" rx="2" fill="#fff8dc" stroke="#d4a017" stroke-width="0.8"/>
                  <circle cx="14" cy="25" r="4" fill="#d4a017" opacity="0.5"/>
                  <rect x="26" y="17" width="35" height="2.5" rx="1" fill="#1e293b"/>
                  <rect x="26" y="22" width="28" height="2" rx="1" fill="#475569"/>
                  <rect x="26" y="27" width="45" height="2" rx="1" fill="#1e293b"/>
                  <rect x="6" y="40" width="30" height="2.5" rx="1" fill="#0d3b9e"/>
                  <rect x="40" y="40" width="20" height="2.5" rx="1" fill="#94a3b8"/>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Voter ID / Election Card ───────────────────────────────────────────
        if (n.includes('voter') || n.includes('election') || n.includes('epic')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#fff1f2">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#ffe4e6"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF"/>
                  <rect x="2" y="2" width="76" height="11" rx="3" fill="#dc2626"/>
                  <text x="40" y="10" text-anchor="middle" font-size="6" fill="#FFFFFF" font-weight="bold">ELECTION COMMISSION — VOTER ID</text>
                  <rect x="6" y="15" width="16" height="20" rx="2" fill="#fee2e2" stroke="#dc2626" stroke-width="0.8"/>
                  <circle cx="14" cy="22" r="4" fill="#dc2626" opacity="0.5"/>
                  <rect x="9" y="28" width="10" height="5" rx="1" fill="#dc2626" opacity="0.4"/>
                  <rect x="26" y="15" width="35" height="2.5" rx="1" fill="#1e293b"/>
                  <rect x="26" y="20" width="28" height="2" rx="1" fill="#475569"/>
                  <rect x="26" y="25" width="32" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="6" y="40" width="45" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="6" y="44" width="30" height="2" rx="1" fill="#94a3b8"/>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Insurance Policy ──────────────────────────────────────────────────
        if (n.includes('insurance') || n.includes('policy') || n.includes('pmfby') || n.includes('fasal bima')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#f0fdf4">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#dcfce7"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF"/>
                  <rect x="2" y="2" width="76" height="10" rx="3" fill="#15803d"/>
                  <text x="40" y="9" text-anchor="middle" font-size="6" fill="#FFFFFF" font-weight="bold">CROP INSURANCE POLICY</text>
                  <text x="40" y="28" text-anchor="middle" font-size="22">🛡️</text>
                  <rect x="10" y="35" width="60" height="1.5" rx="1" fill="#e2e8f0"/>
                  <rect x="10" y="39" width="45" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="10" y="43" width="30" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="58" y="38" width="14" height="7" rx="2" fill="#dcfce7" stroke="#15803d" stroke-width="0.8"/>
                  <text x="65" y="43" text-anchor="middle" font-size="4" fill="#15803d">Active</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Photo / Passport-size Photo ───────────────────────────────────────
        if (n.includes('photo') || n.includes('photograph')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#f8fafc">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#f1f5f9"/>
                  <rect x="22" y="5" width="36" height="44" rx="2" fill="#FFFFFF" stroke="#cbd5e1" stroke-width="1"/>
                  <rect x="24" y="7" width="32" height="24" rx="1" fill="#bae6fd"/>
                  <circle cx="40" cy="17" r="7" fill="#7dd3fc"/>
                  <path d="M26 31 Q40 23 54 31" fill="#93c5fd" stroke="none"/>
                  <rect x="26" y="33" width="28" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="30" y="37" width="20" height="1.5" rx="1" fill="#cbd5e1"/>
                  <rect x="26" y="41" width="28" height="4" rx="1" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="0.8"/>
                  <text x="40" y="44.5" text-anchor="middle" font-size="4" fill="#0369a1">Passport Photo</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Soil / Water Test Report ──────────────────────────────────────────
        if (n.includes('soil') || n.includes('water') || n.includes('test report')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#fefce8">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#fef9c3"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFBEF"/>
                  <rect x="2" y="2" width="76" height="9" rx="3" fill="#92400e"/>
                  <text x="40" y="8.5" text-anchor="middle" font-size="5.5" fill="#FFFFFF" font-weight="bold">SOIL / WATER TEST REPORT</text>
                  <rect x="8" y="14" width="18" height="26" rx="2" fill="#d97706" opacity="0.2" stroke="#d97706" stroke-width="0.8"/>
                  <rect x="10" y="28" width="14" height="10" rx="1" fill="#92400e" opacity="0.5"/>
                  <text x="17" y="20" text-anchor="middle" font-size="10">🧪</text>
                  <rect x="30" y="14" width="40" height="2" rx="1" fill="#1e293b"/>
                  <rect x="30" y="19" width="30" height="1.5" rx="1" fill="#64748b"/>
                  <rect x="30" y="23" width="35" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="30" y="27" width="28" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="30" y="31" width="32" height="1.5" rx="1" fill="#94a3b8"/>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Project Report (DPR) ──────────────────────────────────────────────
        if (n.includes('project report') || n.includes('dpr') || n.includes('detailed')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#f0f9ff">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#dbeafe"/>
                  <rect x="8" y="3" width="50" height="48" rx="3" fill="#FFFFFF" stroke="#bfdbfe" stroke-width="1"/>
                  <rect x="8" y="3" width="50" height="10" rx="3" fill="#1d4ed8"/>
                  <text x="33" y="10" text-anchor="middle" font-size="5.5" fill="#FFFFFF" font-weight="bold">PROJECT REPORT</text>
                  <rect x="12" y="17" width="40" height="2" rx="1" fill="#1e293b"/>
                  <rect x="12" y="21" width="32" height="1.5" rx="1" fill="#64748b"/>
                  <rect x="12" y="25" width="38" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="12" y="29" width="28" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="12" y="33" width="35" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="12" y="37" width="22" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="12" y="43" width="18" height="4" rx="1" fill="#dbeafe" stroke="#3b82f6" stroke-width="0.8"/>
                  <text x="21" y="46.5" text-anchor="middle" font-size="4" fill="#1d4ed8">DPR</text>
                  <rect x="62" y="3" width="14" height="48" rx="3" fill="#1d4ed8" opacity="0.15" stroke="#93c5fd" stroke-width="0.8"/>
                  <text x="69" y="30" text-anchor="middle" font-size="7" fill="#1d4ed8" transform="rotate(-90,69,30)">REPORT</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Electricity Bill ──────────────────────────────────────────────────
        if (n.includes('electricity') || n.includes('electric') || n.includes('power bill')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#fffbeb">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#fef3c7"/>
                  <rect x="6" y="3" width="56" height="48" rx="3" fill="#FFFFFF" stroke="#fde68a" stroke-width="1"/>
                  <rect x="6" y="3" width="56" height="10" rx="3" fill="#d97706"/>
                  <text x="34" y="10" text-anchor="middle" font-size="5.5" fill="#FFFFFF" font-weight="bold">ELECTRICITY BILL</text>
                  <text x="34" y="28" text-anchor="middle" font-size="16">⚡</text>
                  <rect x="10" y="34" width="46" height="1.5" rx="1" fill="#e2e8f0"/>
                  <rect x="10" y="37" width="32" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="10" y="41" width="22" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="44" y="36" width="12" height="7" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="0.8"/>
                  <text x="50" y="41.5" text-anchor="middle" font-size="4" fill="#d97706">PAID</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Application Form ──────────────────────────────────────────────────
        if (n.includes('application form') || n.includes('application') || n.includes('form')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#f0fdf4">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#dcfce7"/>
                  <rect x="8" y="3" width="54" height="48" rx="2" fill="#FFFFFF" stroke="#bbf7d0" stroke-width="1"/>
                  <rect x="8" y="3" width="54" height="9" rx="2" fill="#16a34a"/>
                  <text x="35" y="9.5" text-anchor="middle" font-size="5.5" fill="#FFFFFF" font-weight="bold">APPLICATION FORM</text>
                  <rect x="12" y="16" width="18" height="2.5" rx="1" fill="#16a34a" opacity="0.8"/>
                  <rect x="32" y="16" width="26" height="2.5" rx="1" fill="#e2e8f0"/>
                  <rect x="12" y="21" width="18" height="2.5" rx="1" fill="#16a34a" opacity="0.8"/>
                  <rect x="32" y="21" width="26" height="2.5" rx="1" fill="#e2e8f0"/>
                  <rect x="12" y="26" width="18" height="2.5" rx="1" fill="#16a34a" opacity="0.8"/>
                  <rect x="32" y="26" width="26" height="2.5" rx="1" fill="#e2e8f0"/>
                  <rect x="12" y="32" width="44" height="8" rx="1" fill="#f0fdf4" stroke="#bbf7d0" stroke-width="0.8"/>
                  <text x="34" y="37.5" text-anchor="middle" font-size="4.5" fill="#16a34a">Signature / ಸಹಿ</text>
                  <rect x="12" y="44" width="44" height="3" rx="1" fill="#16a34a" opacity="0.3"/>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── KYC / Identity Proof ──────────────────────────────────────────────
        if (n.includes('kyc') || n.includes('identity') || n.includes('id proof')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#f5f3ff">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#ede9fe"/>
                  <rect x="2" y="2" width="76" height="50" rx="4" fill="#FFFFFF"/>
                  <rect x="2" y="2" width="76" height="11" rx="4" fill="#7c3aed"/>
                  <text x="40" y="10" text-anchor="middle" font-size="6.5" fill="#FFFFFF" font-weight="bold">KYC VERIFICATION</text>
                  <circle cx="22" cy="30" r="10" fill="#ede9fe" stroke="#7c3aed" stroke-width="1"/>
                  <circle cx="22" cy="26" r="4" fill="#7c3aed" opacity="0.6"/>
                  <path d="M12 38 Q22 30 32 38" fill="#7c3aed" opacity="0.4" stroke="none"/>
                  <rect x="36" y="16" width="35" height="2" rx="1" fill="#1e293b"/>
                  <rect x="36" y="20" width="26" height="1.5" rx="1" fill="#64748b"/>
                  <rect x="36" y="24" width="30" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="36" y="30" width="28" height="6" rx="2" fill="#ede9fe" stroke="#7c3aed" stroke-width="0.8"/>
                  <text x="50" y="34.5" text-anchor="middle" font-size="4" fill="#7c3aed">✓ VERIFIED</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── FRUITS FID / MIS / Registration Numbers ───────────────────────────
        if (n.includes('fruits') || n.includes('fid') || n.includes('mis') || n.includes('nrlm') || n.includes('registration')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#ecfdf5">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#d1fae5"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF"/>
                  <rect x="2" y="2" width="76" height="10" rx="3" fill="#065f46"/>
                  <text x="40" y="9" text-anchor="middle" font-size="6" fill="#FFFFFF" font-weight="bold">FRUITS REGISTRATION</text>
                  <text x="40" y="28" text-anchor="middle" font-size="18">🌾</text>
                  <rect x="12" y="34" width="56" height="1.5" rx="1" fill="#e2e8f0"/>
                  <rect x="12" y="38" width="36" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="12" y="42" width="28" height="5" rx="2" fill="#d1fae5" stroke="#065f46" stroke-width="0.8"/>
                  <text x="26" y="46" text-anchor="middle" font-size="4" fill="#065f46">FID: XXXXXXXX</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── SHG Passbook / Group Documents ───────────────────────────────────
        if (n.includes('shg') || n.includes('self help') || n.includes('group') || n.includes('cluster')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#fff7ed">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#fed7aa"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF"/>
                  <rect x="2" y="2" width="76" height="10" rx="3" fill="#ea580c"/>
                  <text x="40" y="9" text-anchor="middle" font-size="6" fill="#FFFFFF" font-weight="bold">SHG / GROUP DOCUMENT</text>
                  <circle cx="22" cy="28" r="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1"/>
                  <circle cx="34" cy="28" r="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1"/>
                  <circle cx="46" cy="28" r="7" fill="#fff7ed" stroke="#ea580c" stroke-width="1"/>
                  <text x="22" y="31" text-anchor="middle" font-size="8">👩</text>
                  <text x="34" y="31" text-anchor="middle" font-size="8">👩</text>
                  <text x="46" y="31" text-anchor="middle" font-size="8">👩</text>
                  <rect x="8" y="40" width="50" height="2" rx="1" fill="#94a3b8"/>
                  <rect x="8" y="44" width="36" height="2" rx="1" fill="#94a3b8"/>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Crop Declaration / Crop Pattern ───────────────────────────────────
        if (n.includes('declaration') || n.includes('crop pattern') || n.includes('crop decl')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#f0fdf4">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#d1fae5"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF" stroke="#a7f3d0" stroke-width="0.8"/>
                  <rect x="2" y="2" width="76" height="9" rx="3" fill="#065f46"/>
                  <text x="40" y="8.5" text-anchor="middle" font-size="5.5" fill="#FFFFFF" font-weight="bold">CROP DECLARATION</text>
                  <text x="16" y="30" text-anchor="middle" font-size="18">🌾</text>
                  <rect x="28" y="14" width="40" height="2" rx="1" fill="#1e293b"/>
                  <rect x="28" y="18" width="30" height="1.5" rx="1" fill="#64748b"/>
                  <rect x="28" y="22" width="35" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="28" y="26" width="28" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="28" y="30" width="32" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="8" y="42" width="20" height="4" rx="1" fill="#d1fae5" stroke="#065f46" stroke-width="0.8"/>
                  <text x="18" y="45.5" text-anchor="middle" font-size="4" fill="#065f46">Farmer Sign</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── Water Source Certificate ──────────────────────────────────────────
        if (n.includes('water source') || n.includes('water body') || n.includes('lease deed')) {
            return `<div class="doc-visual-card">
              <div class="doc-visual-thumb" style="background:#eff6ff">
                <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
                  <rect width="80" height="54" rx="4" fill="#dbeafe"/>
                  <rect x="2" y="2" width="76" height="50" rx="3" fill="#FFFFFF"/>
                  <rect x="2" y="2" width="76" height="9" rx="3" fill="#1d4ed8"/>
                  <text x="40" y="8.5" text-anchor="middle" font-size="5.5" fill="#FFFFFF" font-weight="bold">WATER SOURCE CERTIFICATE</text>
                  <text x="22" y="32" text-anchor="middle" font-size="20">💧</text>
                  <rect x="36" y="14" width="36" height="2" rx="1" fill="#1e293b"/>
                  <rect x="36" y="18" width="26" height="1.5" rx="1" fill="#64748b"/>
                  <rect x="36" y="22" width="30" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="36" y="26" width="24" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="36" y="30" width="28" height="1.5" rx="1" fill="#94a3b8"/>
                  <rect x="8" y="42" width="60" height="4" rx="2" fill="#dbeafe" stroke="#3b82f6" stroke-width="0.8"/>
                  <text x="38" y="45.5" text-anchor="middle" font-size="4" fill="#1d4ed8">Certified by Revenue Authority</text>
                </svg>
              </div>
              <span class="doc-visual-label">${docName}</span>
            </div>`;
        }

        // ── General / Fallback Document ───────────────────────────────────────
        return `<div class="doc-visual-card">
          <div class="doc-visual-thumb" style="background:#f8fafc">
            <svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg">
              <rect width="80" height="54" rx="4" fill="#f1f5f9"/>
              <rect x="12" y="4" width="46" height="46" rx="3" fill="#FFFFFF" stroke="#cbd5e1" stroke-width="1"/>
              <polygon points="44,4 58,4 58,18" fill="#e2e8f0"/>
              <rect x="18" y="14" width="30" height="2" rx="1" fill="#94a3b8"/>
              <rect x="18" y="19" width="26" height="2" rx="1" fill="#cbd5e1"/>
              <rect x="18" y="24" width="28" height="2" rx="1" fill="#cbd5e1"/>
              <rect x="18" y="29" width="20" height="2" rx="1" fill="#cbd5e1"/>
              <rect x="18" y="34" width="24" height="2" rx="1" fill="#cbd5e1"/>
              <rect x="18" y="39" width="16" height="5" rx="1" fill="#dbeafe" stroke="#3b82f6" stroke-width="0.6"/>
              <text x="26" y="43" text-anchor="middle" font-size="4" fill="#2563eb">Official</text>
            </svg>
          </div>
          <span class="doc-visual-label">${docName}</span>
        </div>`;
    }

    // =========================================================================
    // 7. LIVE GOVERNMENT SCHEMES LOADER (/api/government-schemes)
    // =========================================================================
    const schemesCategoryPills = document.querySelectorAll("#schemesCategoryPills .pill-btn");
    const schemesCardsContainer = document.getElementById("schemesCardsContainer");
    const schemesSearchInput = document.getElementById("schemesSearchInput");
    const schemesCountBadge = document.getElementById("schemesCountBadge");
    const btnSchemesAskAI = document.getElementById("btnSchemesAskAI");

    async function loadGovernmentSchemes(categoryFilter = "all", searchQuery = "") {
        if (!schemesCardsContainer) return;

        try {
            let url = `/api/government-schemes?state=${encodeURIComponent(appState.stateName || 'Karnataka')}&acres=${appState.acres || 2.0}`;
            if (categoryFilter && categoryFilter !== "all") {
                url += `&category=${encodeURIComponent(categoryFilter)}`;
            }

            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            let schemes = data.schemes || [];
            appState.schemesData = schemes;

            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase().trim();
                schemes = schemes.filter(s =>
                    (s.name && s.name.toLowerCase().includes(q)) ||
                    (s.short_description && s.short_description.toLowerCase().includes(q)) ||
                    (s.category && s.category.toLowerCase().includes(q)) ||
                    (Array.isArray(s.benefits) ? s.benefits.some(b => String(b).toLowerCase().includes(q)) : (s.benefits && String(s.benefits).toLowerCase().includes(q)))
                );
            }

            const isKn = (window.KrishiTranslations && window.KrishiTranslations.getCurrentLang() === "kn");
            if (schemesCountBadge) {
                schemesCountBadge.textContent = isKn ? `${schemes.length} ಯೋಜನೆಗಳು ಲಭ್ಯವಿವೆ` : `${schemes.length} Schemes Available`;
            }

            if (schemes.length === 0) {
                schemesCardsContainer.innerHTML = `
                    <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: #FFFFFF; border-radius: var(--radius-md); border: 1px solid var(--border-color); box-shadow: var(--shadow-subtle);">
                        <div style="font-size: 36px; margin-bottom: 10px;">🔍</div>
                        <h4 style="color: var(--text-primary); font-size: 16px; margin-bottom: 6px;">
                            ${isKn ? 'ಯಾವುದೇ ಯೋಜನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ' : 'No matching government schemes found'}
                        </h4>
                        <p style="color: var(--text-secondary); font-size: 13px; max-width: 450px; margin: 0 auto 16px;">
                            ${isKn ? 'ನಿಮ್ಮ ಹುಡುಕಾಟ ಅಥವಾ ಫಿಲ್ಟರ್ ಅನ್ನು ಬದಲಾಯಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : 'Try adjusting your search query or selecting a different category filter.'}
                        </p>
                        <button type="button" class="btn btn-secondary btn-sm" id="btnResetSchemesFilter">
                            🔄 ${isKn ? 'ಎಲ್ಲಾ ಯೋಜನೆಗಳನ್ನು ತೋರಿಸಿ' : 'Reset & Show All Schemes'}
                        </button>
                    </div>
                `;
                const resetBtn = document.getElementById("btnResetSchemesFilter");
                if (resetBtn) {
                    resetBtn.addEventListener("click", () => {
                        if (schemesSearchInput) schemesSearchInput.value = "";
                        const allPill = document.querySelector("#schemesCategoryPills .pill-btn[data-category='all']");
                        if (allPill) allPill.click();
                        else loadGovernmentSchemes("all", "");
                    });
                }
                return;
            }

            schemesCardsContainer.innerHTML = "";
            schemes.forEach(scheme => {
                const card = document.createElement("div");
                const isCentral = (scheme.level || '').toLowerCase().includes("central");
                card.className = `scheme-card ${isCentral ? 'central-gov' : 'karnataka-state'}`;

                const levelBadge = isCentral
                    ? `<span class="badge info">${isKn ? '🇮🇳 ಕೇಂದ್ರ ಸರ್ಕಾರ' : '🇮🇳 Central Govt'}</span>`
                    : `<span class="badge gold">${isKn ? '🏛️ ಕರ್ನಾಟಕ ಸರ್ಕಾರ' : '🏛️ Karnataka State'}</span>`;

                const catLabel = scheme.category ? scheme.category.toUpperCase() : (isKn ? 'ಕೃಷಿ ಯೋಜನೆ' : 'AGRICULTURE WELFARE');

                // Format Benefits
                let benefitsContent = '';
                if (Array.isArray(scheme.benefits) && scheme.benefits.length > 0) {
                    benefitsContent = `<ul class="scheme-benefit-items">${scheme.benefits.map(b => `<li>${b}</li>`).join('')}</ul>`;
                } else if (typeof scheme.benefits === 'string' && scheme.benefits.trim()) {
                    benefitsContent = `<div>${scheme.benefits}</div>`;
                } else {
                    benefitsContent = `<div>${isKn ? 'ಸರ್ಕಾರದ ಮಾರ್ಗಸೂಚಿಯಂತೆ ಆರ್ಥಿಕ ನೆರವು ಮತ್ತು ಸಹಾಯಧನ.' : 'Direct financial subsidy and input assistance as per scheme guidelines.'}</div>`;
                }

                // Format Eligibility
                const eligText = Array.isArray(scheme.eligibility_conditions)
                    ? scheme.eligibility_conditions.join(' • ')
                    : (scheme.eligibility || (isKn ? 'ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರು (ಜಮೀನು ಹೊಂದಿರುವವರು).' : 'Small and marginal farmers with active operational landholding.'));

                // Format Documents Required
                let docsHtml = '';
                const docsList = scheme.documents_required;
                if (Array.isArray(docsList) && docsList.length > 0) {
                    docsHtml = `<div class="scheme-doc-visual-row">${docsList.map(d => getDocVisualCard(d)).join('')}</div>`;
                } else if (typeof docsList === 'string' && docsList.trim()) {
                    // Handle comma-separated string list
                    const parts = docsList.split(/[,;]/).map(s => s.trim()).filter(Boolean);
                    if (parts.length > 1) {
                        docsHtml = `<div class="scheme-doc-visual-row">${parts.map(d => getDocVisualCard(d)).join('')}</div>`;
                    } else {
                        docsHtml = `<div class="scheme-doc-visual-row">${getDocVisualCard(docsList.trim())}</div>`;
                    }
                } else {
                    // Default fallback documents
                    docsHtml = `
                        <div class="scheme-doc-visual-row">
                            ${getDocVisualCard(isKn ? 'ಆಧಾರ್ ಕಾರ್ಡ್' : 'Aadhaar Card')}
                            ${getDocVisualCard(isKn ? 'ಪಹಣಿ / RTC' : 'Bhoomi RTC (Pahani)')}
                            ${getDocVisualCard(isKn ? 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್' : 'Bank Passbook seeded with NPCI')}
                        </div>
                    `;
                }

                const portalLink = scheme.official_portal
                    ? `<a href="${scheme.official_portal}" target="_blank" rel="noopener" class="scheme-portal-btn">${isKn ? 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ ↗' : 'Visit Official Portal ↗'}</a>`
                    : '';

                card.innerHTML = `
                    <div>
                        <div class="scheme-card-header">
                            <span class="scheme-cat-pill">${catLabel}</span>
                            ${levelBadge}
                        </div>

                        <h3 class="scheme-card-title">${scheme.name}</h3>

                        <p class="scheme-desc-text">
                            ${scheme.short_description || scheme.description || ''}
                        </p>

                        <div class="scheme-benefit-box">
                            <strong>💰 ${isKn ? 'ಪ್ರಮುಖ ಆರ್ಥಿಕ ಪ್ರಯೋಜನಗಳು:' : 'Key Financial Benefits:'}</strong>
                            ${benefitsContent}
                        </div>

                        <div class="scheme-meta-grid">
                            <div class="scheme-meta-block">
                                <strong>🎯 ${isKn ? 'ಅರ್ಹತೆಯ ಮಾನದಂಡ:' : 'Eligibility Criteria:'}</strong>
                                <div>${eligText}</div>
                            </div>

                            <div class="scheme-meta-block">
                                <strong>📑 ${isKn ? 'ಅಗತ್ಯವಿರುವ ದಾಖಲೆಗಳು:' : 'Required Documents:'}</strong>
                                ${docsHtml}
                            </div>
                        </div>
                    </div>

                    <div class="scheme-card-footer">
                        <span class="scheme-verified-tag">
                            🛡️ ${isKn ? 'ದೃಢೀಕೃತ ಯೋಜನೆ' : 'Verified Direct Link'}
                        </span>
                        <div class="scheme-actions-group">
                            <button type="button" class="btn-ask-scheme-ai" data-scheme="${scheme.name}" title="Ask AI Voice Assistant">
                                💬 ${isKn ? 'ಧ್ವನಿ ಸಹಾಯ' : 'Ask AI'}
                            </button>
                            ${portalLink}
                        </div>
                    </div>
                `;

                // Wire up card Ask AI button
                const btnAsk = card.querySelector(".btn-ask-scheme-ai");
                if (btnAsk) {
                    btnAsk.addEventListener("click", () => {
                        const sName = btnAsk.dataset.scheme || scheme.name;
                        const promptText = isKn
                            ? `ನನ್ನ ಜಮೀನಿಗೆ ${sName} ಯೋಜನೆಯಿಂದ ಸಿಗುವ ಆರ್ಥಿಕ ಪ್ರಯೋಜನಗಳು, ಅರ್ಹತೆ ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನವನ್ನು ವಿವರವಾಗಿ ತಿಳಿಸಿ.`
                            : `Explain the key benefits, eligibility criteria, and application procedure for ${sName}.`;
                        navigateToPage("page-chatbot");
                        const inputChat = document.getElementById("inputUserChat");
                        const btnSend = document.getElementById("btnSendChat");
                        if (inputChat) {
                            inputChat.value = promptText;
                            if (btnSend) setTimeout(() => btnSend.click(), 250);
                        }
                    });
                }

                schemesCardsContainer.appendChild(card);
            });
        } catch (err) {
            if (schemesCardsContainer) {
                schemesCardsContainer.innerHTML = `<div class="badge danger">Could not load schemes: ${err.message}</div>`;
            }
        }
    }

    schemesCategoryPills.forEach(pill => {
        pill.addEventListener("click", () => {
            schemesCategoryPills.forEach(p => p.classList.remove("active"));
            pill.classList.add("active");
            const cat = pill.dataset.category || "all";
            loadGovernmentSchemes(cat, schemesSearchInput ? schemesSearchInput.value : "");
        });
    });

    if (schemesSearchInput) {
        schemesSearchInput.addEventListener("input", (e) => {
            const activePill = document.querySelector("#schemesCategoryPills .pill-btn.active");
            const cat = activePill ? activePill.dataset.category : "all";
            loadGovernmentSchemes(cat, e.target.value);
        });
    }

    if (btnSchemesAskAI) {
        btnSchemesAskAI.addEventListener("click", () => {
            const isKn = (window.KrishiTranslations && window.KrishiTranslations.getCurrentLang() === "kn");
            const promptText = isKn
                ? "ಕರ್ನಾಟಕದ ಸಣ್ಣ ರೈತರಿಗೆ ಲಭ್ಯವಿರುವ ಪ್ರಮುಖ ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಸರ್ಕಾರದ ಕೃಷಿ ಯೋಜನೆಗಳು ಹಾಗೂ ಸಬ್ಸಿಡಿಗಳ ಬಗ್ಗೆ ತಿಳಿಸಿ."
                : "What are the most beneficial central and Karnataka state government schemes, subsidies, and PM-Kisan installments available for my land size?";
            navigateToPage("page-chatbot");
            const inputChat = document.getElementById("inputUserChat");
            const btnSend = document.getElementById("btnSendChat");
            if (inputChat) {
                inputChat.value = promptText;
                if (btnSend) setTimeout(() => btnSend.click(), 250);
            }
        });
    }

    // =========================================================================
    // 8. INITIAL BOOTSTRAP
    // =========================================================================
    loadPersistedProfile();
    loadKrishiMarataVahiniPrices();
    loadMarketTrendAnalytics("Maize", "Davanagere APMC", 7);
    loadGovernmentSchemes("all");
    window.loadCropLifecycle("Maize", 2.0);
});


