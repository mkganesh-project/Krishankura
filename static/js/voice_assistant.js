/**
 * voice_assistant.js
 * ==================
 * 1-to-1 Interactive Bilingual (Kannada & English) Voice Assistant for KrishiMitra AI.
 * 
 * Supports both:
 * 1. Dedicated AI Voice Page (#page-chatbot)
 * 2. Bottom-Right Floating AI Voice Assistant Widget (#floatingVoicePanel)
 *
 * Enforces single speaking language lock:
 * Uses ONLY 1 language to speak aloud until the user explicitly asks for a change.
 * Stores and renders both replies cleanly without raw JSON mixing.
 */

document.addEventListener("DOMContentLoaded", () => {
    // --- Session Setup ---
    let sessionId = localStorage.getItem("krishimitra_chat_session_id");
    if (!sessionId) {
        sessionId = "farmer_session_" + Math.random().toString(36).substring(2, 10);
        localStorage.setItem("krishimitra_chat_session_id", sessionId);
    }

    // Active Locked Speaking Language (Default: Kannada)
    let activeSpeakingLanguage = localStorage.getItem("krishimitra_speaking_lang") || "Kannada";

    // --- Main Page DOM Elements ---
    const chatStream = document.getElementById("chatStream");
    const inputUserChat = document.getElementById("inputUserChat");
    const btnSendChat = document.getElementById("btnSendChat");
    const btnVoiceMic = document.getElementById("btnVoiceMic");
    const micStatusText = document.getElementById("micStatusText");
    const selectVoiceSpeaker = document.getElementById("selectVoiceSpeaker");
    const selectChatLang = document.getElementById("selectChatLang");
    const rangePace = document.getElementById("rangePace");
    const paceValueLabel = document.getElementById("paceValueLabel");
    const checkAutoSpeak = document.getElementById("checkAutoSpeak");
    const memoryBadgesContainer = document.getElementById("memoryBadgesContainer");

    // --- Floating Bottom-Right Bot DOM Elements ---
    const floatingVoiceFab = document.getElementById("floatingVoiceFab");
    const floatingFabCallout = document.getElementById("floatingFabCallout");
    const floatingVoicePanel = document.getElementById("floatingVoicePanel");
    const btnFloatingClose = document.getElementById("btnFloatingClose");
    const btnFloatingExpand = document.getElementById("btnFloatingExpand");
    const btnFloatingLangToggle = document.getElementById("btnFloatingLangToggle");
    const floatingVoiceSpeaker = document.getElementById("floatingVoiceSpeaker");
    const floatingWaveVisualizer = document.getElementById("floatingWaveVisualizer");
    const floatingChatStream = document.getElementById("floatingChatStream");
    const btnFloatingMic = document.getElementById("btnFloatingMic");
    const inputFloatingChat = document.getElementById("inputFloatingChat");
    const btnSendFloatingChat = document.getElementById("btnSendFloatingChat");
    const floatingMicStatusText = document.getElementById("floatingMicStatusText");
    const floatingQuickChips = document.querySelectorAll(".floating-chip-btn");

    // Audio Player State
    let currentAudioPlayer = null;
    let isListening = false;
    let speechRecognizer = null;

    // --- Language Sync Helpers ---
    function syncLanguageUI() {
        if (selectChatLang) selectChatLang.value = activeSpeakingLanguage;
        if (btnFloatingLangToggle) {
            btnFloatingLangToggle.textContent = (activeSpeakingLanguage === "English") ? "English" : "ಕನ್ನಡ";
            btnFloatingLangToggle.classList.toggle("kn", activeSpeakingLanguage === "Kannada");
        }
        if (speechRecognizer) {
            speechRecognizer.lang = (activeSpeakingLanguage === "English") ? "en-IN" : "kn-IN";
        }
        const langPromptPlaceholder = (activeSpeakingLanguage === "English")
            ? "Type or speak your farming question..."
            : "ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಯನ್ನು ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ...";
        if (inputUserChat) inputUserChat.placeholder = langPromptPlaceholder;
        if (inputFloatingChat) inputFloatingChat.placeholder = langPromptPlaceholder;
    }

    if (selectChatLang) {
        selectChatLang.value = activeSpeakingLanguage;
        selectChatLang.addEventListener("change", (e) => {
            activeSpeakingLanguage = e.target.value;
            localStorage.setItem("krishimitra_speaking_lang", activeSpeakingLanguage);
            syncLanguageUI();
        });
    }

    if (btnFloatingLangToggle) {
        btnFloatingLangToggle.addEventListener("click", () => {
            activeSpeakingLanguage = (activeSpeakingLanguage === "English") ? "Kannada" : "English";
            localStorage.setItem("krishimitra_speaking_lang", activeSpeakingLanguage);
            syncLanguageUI();
        });
    }

    // Synchronize speaker dropdowns
    if (floatingVoiceSpeaker && selectVoiceSpeaker) {
        floatingVoiceSpeaker.addEventListener("change", (e) => {
            selectVoiceSpeaker.value = e.target.value;
        });
        selectVoiceSpeaker.addEventListener("change", (e) => {
            floatingVoiceSpeaker.value = e.target.value;
        });
    }

    // Synchronize when global site language changes (EN <-> Kannada)
    window.addEventListener("krishimitra:languageChanged", (e) => {
        const lang = e.detail ? e.detail.language : "en";
        activeSpeakingLanguage = (lang === "kn") ? "Kannada" : "English";
        localStorage.setItem("krishimitra_speaking_lang", activeSpeakingLanguage);
        syncLanguageUI();
    });

    syncLanguageUI();

    // --- Update Pace Label ---
    if (rangePace && paceValueLabel) {
        rangePace.addEventListener("input", (e) => {
            paceValueLabel.textContent = `${e.target.value}x`;
        });
    }

    // --- Audio Wave Visualizer Helper ---
    function setAudioPlayingState(isPlaying) {
        if (floatingWaveVisualizer) {
            if (isPlaying) {
                floatingWaveVisualizer.classList.add("active");
            } else {
                floatingWaveVisualizer.classList.remove("active");
            }
        }
    }

    // --- Initialize Web Speech Recognition (STT) ---
    function initSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn("Web Speech API not supported in this browser. Fallback to text input.");
            return null;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            isListening = true;
            if (btnVoiceMic) btnVoiceMic.classList.add("listening");
            if (btnFloatingMic) btnFloatingMic.classList.add("listening");
            setAudioPlayingState(true);

            const langLabel = (activeSpeakingLanguage === "English") ? "English" : "Kannada (ಕನ್ನಡ)";
            const statusMsg = `🔴 Listening... Speak now in ${langLabel}`;

            if (micStatusText) {
                micStatusText.textContent = statusMsg;
                micStatusText.style.color = "#dc2626";
            }
            if (floatingMicStatusText) {
                floatingMicStatusText.textContent = statusMsg;
                floatingMicStatusText.style.color = "#dc2626";
            }
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (inputUserChat) inputUserChat.value = transcript;
            if (inputFloatingChat) inputFloatingChat.value = transcript;

            const acquiredMsg = `Acquired: "${transcript}"`;
            if (micStatusText) {
                micStatusText.textContent = acquiredMsg;
                micStatusText.style.color = "#16a34a";
            }
            if (floatingMicStatusText) {
                floatingMicStatusText.textContent = acquiredMsg;
                floatingMicStatusText.style.color = "#16a34a";
            }

            setTimeout(() => {
                sendMessage(transcript);
            }, 300);
        };

        recognition.onerror = (event) => {
            console.warn("Speech recognition error:", event.error);
            isListening = false;
            if (btnVoiceMic) btnVoiceMic.classList.remove("listening");
            if (btnFloatingMic) btnFloatingMic.classList.remove("listening");
            setAudioPlayingState(false);

            const errMsg = `Mic paused (${event.error}). Tap mic or type message.`;
            if (micStatusText) {
                micStatusText.textContent = errMsg;
                micStatusText.style.color = "#6b7280";
            }
            if (floatingMicStatusText) {
                floatingMicStatusText.textContent = errMsg;
                floatingMicStatusText.style.color = "#6b7280";
            }
        };

        recognition.onend = () => {
            isListening = false;
            if (btnVoiceMic) btnVoiceMic.classList.remove("listening");
            if (btnFloatingMic) btnFloatingMic.classList.remove("listening");
            setAudioPlayingState(false);

            if (micStatusText) {
                micStatusText.textContent = "Tap mic to speak or type your question below";
                micStatusText.style.color = "#6b7280";
            }
            if (floatingMicStatusText) {
                floatingMicStatusText.textContent = "🎙️ Tap mic to speak in Kannada or English • Real Sarvam AI";
                floatingMicStatusText.style.color = "#6b7280";
            }
        };

        return recognition;
    }

    speechRecognizer = initSpeechRecognition();

    // --- Microphone Trigger Helper ---
    function toggleVoiceRecognition() {
        if (!speechRecognizer) {
            alert("Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge, or type your question.");
            return;
        }

        if (isListening) {
            speechRecognizer.stop();
        } else {
            speechRecognizer.lang = (activeSpeakingLanguage === "English") ? "en-IN" : "kn-IN";
            try {
                speechRecognizer.start();
            } catch (e) {
                console.error("Mic start error:", e);
            }
        }
    }

    if (btnVoiceMic) {
        btnVoiceMic.addEventListener("click", toggleVoiceRecognition);
    }
    if (btnFloatingMic) {
        btnFloatingMic.addEventListener("click", toggleVoiceRecognition);
    }

    // --- Play Audio Output Helper ---
    function playAudioOutput(base64Audio, fallbackText, langCode = "kn-IN") {
        if (currentAudioPlayer) {
            try {
                currentAudioPlayer.pause();
            } catch (e) {}
            currentAudioPlayer = null;
        }

        // 1. Play Sarvam AI audio WAV if provided
        if (base64Audio) {
            try {
                const audio = new Audio("data:audio/wav;base64," + base64Audio);
                currentAudioPlayer = audio;
                setAudioPlayingState(true);
                audio.onended = () => setAudioPlayingState(false);
                audio.onerror = () => setAudioPlayingState(false);
                audio.play().catch(err => {
                    console.warn("Autoplay blocked, user interaction required:", err);
                    setAudioPlayingState(false);
                });
                return;
            } catch (err) {
                console.error("Sarvam audio play error:", err);
                setAudioPlayingState(false);
            }
        }

        // 2. Fallback to client browser Web Speech API
        if ("speechSynthesis" in window && fallbackText) {
            try {
                window.speechSynthesis.cancel();
                const utter = new SpeechSynthesisUtterance(fallbackText);
                utter.lang = langCode;
                utter.rate = rangePace ? parseFloat(rangePace.value) : 1.0;

                const voices = window.speechSynthesis.getVoices();
                const matchedVoice = voices.find(v => v.lang.startsWith(langCode.substring(0, 2)));
                if (matchedVoice) utter.voice = matchedVoice;

                utter.onstart = () => setAudioPlayingState(true);
                utter.onend = () => setAudioPlayingState(false);
                utter.onerror = () => setAudioPlayingState(false);

                window.speechSynthesis.speak(utter);
            } catch (err) {
                console.warn("Client TTS error:", err);
                setAudioPlayingState(false);
            }
        }
    }

    // --- Text Sanitizer (Guarantees NO JSON Syntax Leaks) ---
    function cleanDisplayText(text) {
        if (!text) return "";
        let s = String(text).trim();
        if (s.includes('"english_reply"') || s.includes('"kannada_reply"')) {
            try {
                const parsed = JSON.parse(s);
                return parsed.kannada_reply || parsed.english_reply || s;
            } catch (e) {
                s = s.replace(/\{?\s*"(?:english|kannada)_reply"\s*:\s*"?/g, "");
                s = s.replace(/"?,\s*"(?:english|kannada)_reply".*$/s, "");
                s = s.replace(/["\}]+$/g, "");
            }
        }
        return s.trim();
    }

    // --- Render Message Bubble in Both Chat Streams ---
    function appendMessage(sender, data) {
        const streams = [chatStream, floatingChatStream].filter(Boolean);
        if (streams.length === 0) return;

        streams.forEach(stream => {
            const isFloating = (stream === floatingChatStream);
            const msgDiv = document.createElement("div");
            msgDiv.className = `chat-bubble ${sender}`;
            msgDiv.style.marginBottom = isFloating ? "12px" : "16px";

            if (sender === "user") {
                msgDiv.innerHTML = `
                    <div style="display: flex; justify-content: flex-end;">
                        <div style="background: var(--brand-primary, #174D35); color: #ffffff; padding: ${isFloating ? '9px 15px' : '12px 18px'}; border-radius: 18px 18px 4px 18px; max-width: ${isFloating ? '85%' : '80%'}; font-size: ${isFloating ? '13px' : '14px'}; box-shadow: 0 2px 8px rgba(23, 77, 53, 0.2);">
                            <div style="font-size: 10px; opacity: 0.85; margin-bottom: 2px; font-weight: 600;">👤 Farmer</div>
                            <div>${data.text}</div>
                        </div>
                    </div>
                `;
            } else {
                const kannadaReply = cleanDisplayText(data.kannada_reply);
                const englishReply = cleanDisplayText(data.english_reply);
                const speakingTag = (activeSpeakingLanguage === "English") ? "🔊 English" : "🔊 ಕನ್ನಡ";

                msgDiv.innerHTML = `
                    <div style="display: flex; justify-content: flex-start;">
                        <div style="background: #ffffff; border: 1px solid var(--border-color, #E2E8E1); border-left: 4px solid var(--brand-primary, #174D35); padding: ${isFloating ? '12px 14px' : '16px 20px'}; border-radius: 4px 18px 18px 18px; max-width: ${isFloating ? '96%' : '92%'}; box-shadow: 0 4px 14px rgba(23, 77, 53, 0.05);">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">
                                <strong style="color: var(--brand-primary, #174D35); font-size: ${isFloating ? '13px' : '14px'}; display: flex; align-items: center; gap: 6px; font-family: var(--font-heading);">
                                    🌱 Krishankura AI • ಕೃಷಾಂಕುರ
                                </strong>
                                <div style="display: flex; gap: 4px; align-items: center;">
                                    <span class="badge success" style="font-size: 10px; padding: 2px 7px;">${speakingTag}</span>
                                    <span class="badge info" style="font-size: 10px; padding: 2px 7px;">🎙️ Sarvam AI</span>
                                </div>
                            </div>

                            <!-- Kannada Reply Block -->
                            <div style="background: #FAF9F3; border: 1px solid #EAE5D5; padding: ${isFloating ? '10px 12px' : '12px 14px'}; border-radius: 10px; margin-bottom: 10px;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                                    <span style="font-size: 11px; font-weight: 700; color: #8C6A2E;">🟡 ಕನ್ನಡ (Kannada)</span>
                                    <button type="button" class="btn btn-secondary btn-sm btn-play-kn" style="padding: 2px 9px; font-size: 11px; border-radius: 12px;">
                                        🔊 ಕೇಳಿ
                                    </button>
                                </div>
                                <div style="font-size: ${isFloating ? '13px' : '14px'}; line-height: 1.6; color: #17251D; font-family: 'Noto Sans Kannada', sans-serif;">
                                    ${kannadaReply}
                                </div>
                            </div>

                            <!-- English Reply Block -->
                            <div style="background: var(--bg-soft-green, #EDF3EE); border: 1px solid var(--border-color, #E2E8E1); padding: ${isFloating ? '10px 12px' : '12px 14px'}; border-radius: 10px;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                                    <span style="font-size: 11px; font-weight: 700; color: var(--brand-primary, #174D35);">🟢 English</span>
                                    <button type="button" class="btn btn-secondary btn-sm btn-play-en" style="padding: 2px 9px; font-size: 11px; border-radius: 12px;">
                                        🔊 Listen
                                    </button>
                                </div>
                                <div style="font-size: ${isFloating ? '13px' : '14px'}; line-height: 1.55; color: #17251D;">
                                    ${englishReply}
                                </div>
                            </div>

                            ${(data.visual_aid && data.visual_aid.needs_visual && data.visual_aid.image_url) ? `
                                <div class="visual-aid-card" style="margin-top: 10px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 6px rgba(0,0,0,0.06);">
                                    <div style="background: #f1f5f9; padding: 6px 10px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0;">
                                        <span style="font-size: 11px; font-weight: 700; color: #334155;">
                                            🖼️ Visual Representation
                                        </span>
                                        <span class="badge info" style="font-size: 9px;">${data.visual_aid.visual_type || 'DIAGRAM'}</span>
                                    </div>
                                    <div style="background: #0f172a; text-align: center; display: flex; align-items: center; justify-content: center;">
                                        <img src="${data.visual_aid.image_url}" alt="${data.visual_aid.caption_english || 'Visual'}" style="width: 100%; max-height: ${isFloating ? '200px' : '360px'}; object-fit: contain; display: block;" loading="lazy">
                                    </div>
                                    <div style="padding: 8px 10px; background: #f8fafc; font-size: 11.5px; border-top: 1px solid #e2e8f0;">
                                        ${data.visual_aid.caption_kannada ? `<div style="font-weight: 600; color: #1e293b;">${data.visual_aid.caption_kannada}</div>` : ''}
                                        ${data.visual_aid.caption_english ? `<div style="color: #64748b; font-size: 11px; margin-top: 2px;">${data.visual_aid.caption_english}</div>` : ''}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;

                // Voice playback listeners
                const btnPlayKn = msgDiv.querySelector(".btn-play-kn");
                const btnPlayEn = msgDiv.querySelector(".btn-play-en");

                if (btnPlayKn) {
                    btnPlayKn.addEventListener("click", async () => {
                        btnPlayKn.textContent = "⏳...";
                        await requestAndPlayVoice(kannadaReply, "kn-IN");
                        btnPlayKn.textContent = "🔊 ಕೇಳಿ";
                    });
                }

                if (btnPlayEn) {
                    btnPlayEn.addEventListener("click", async () => {
                        btnPlayEn.textContent = "⏳...";
                        await requestAndPlayVoice(englishReply, "en-IN");
                        btnPlayEn.textContent = "🔊 Listen";
                    });
                }
            }

            stream.appendChild(msgDiv);
            stream.scrollTop = stream.scrollHeight;
        });
    }

    // --- Request Sarvam Voice Synthesis on Demand ---
    async function requestAndPlayVoice(text, langCode) {
        const speaker = (floatingVoiceSpeaker && floatingVoiceSpeaker.value) ? floatingVoiceSpeaker.value : (selectVoiceSpeaker ? selectVoiceSpeaker.value : "kavya");
        const pace = rangePace ? parseFloat(rangePace.value) : 1.0;

        try {
            const res = await fetch("/api/voice/speak", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    text: text,
                    language_code: langCode,
                    speaker: speaker,
                    pace: pace
                })
            });

            const data = await res.json();
            playAudioOutput(data.audio_base64, text, langCode);
        } catch (err) {
            console.warn("Sarvam voice request failed, using client TTS:", err);
            playAudioOutput(null, text, langCode);
        }
    }

    // --- Update Conversational Memory Badges ---
    function updateMemoryBadges(memory) {
        if (!memoryBadgesContainer || !memory) return;
        memoryBadgesContainer.innerHTML = "";

        const keys = Object.keys(memory);
        if (keys.length === 0) {
            memoryBadgesContainer.innerHTML = `<span style="font-size: 12px; color: var(--text-muted);">No active memory entities yet. Talk to the bot!</span>`;
            return;
        }

        keys.forEach(k => {
            const val = memory[k];
            if (val !== null && val !== undefined) {
                const badge = document.createElement("span");
                badge.className = "badge info";
                badge.style.fontSize = "11px";
                badge.style.padding = "3px 8px";
                badge.textContent = `📌 ${k}: ${val}`;
                memoryBadgesContainer.appendChild(badge);
            }
        });
    }

    // --- Send Chat Message ---
    async function sendMessage(text) {
        const rawText = text || (inputFloatingChat && inputFloatingChat.value.trim() ? inputFloatingChat.value : (inputUserChat ? inputUserChat.value : ""));
        const msgText = (rawText || "").trim();
        if (!msgText) return;

        if (inputUserChat) inputUserChat.value = "";
        if (inputFloatingChat) inputFloatingChat.value = "";

        appendMessage("user", { text: msgText });

        // Show thinking indicator in both streams
        const thinkingIndicators = [];
        [chatStream, floatingChatStream].filter(Boolean).forEach(stream => {
            const tDiv = document.createElement("div");
            tDiv.className = "thinking-indicator";
            tDiv.style.marginBottom = "10px";
            tDiv.innerHTML = `
                <div style="display: inline-flex; align-items: center; gap: 6px; background: #f8fafc; padding: 6px 12px; border-radius: 12px; font-size: 11px; color: var(--text-muted); border: 1px solid var(--border-color, #E2E8DF);">
                    <div class="spinner" style="width: 12px; height: 12px; border-width: 2px;"></div>
                    <span>ಕೃಷಿಮಿತ್ರ AI ಯೋಚಿಸುತ್ತಿದೆ... Generating bilingual replies...</span>
                </div>
            `;
            stream.appendChild(tDiv);
            stream.scrollTop = stream.scrollHeight;
            thinkingIndicators.push(tDiv);
        });

        const speaker = (floatingVoiceSpeaker && floatingVoiceSpeaker.value) ? floatingVoiceSpeaker.value : (selectVoiceSpeaker ? selectVoiceSpeaker.value : "kavya");
        const pace = rangePace ? parseFloat(rangePace.value) : 1.0;

        try {
            const res = await fetch("/api/chat/message", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    session_id: sessionId,
                    message: msgText,
                    preferred_language: activeSpeakingLanguage,
                    voice_speaker: speaker,
                    voice_pace: pace,
                    latitude: (window.appState && window.appState.latitude) ? window.appState.latitude : null,
                    longitude: (window.appState && window.appState.longitude) ? window.appState.longitude : null,
                    district: (window.appState && window.appState.districtName) ? window.appState.districtName : null,
                    state: (window.appState && window.appState.stateName) ? window.appState.stateName : null
                })
            });

            const data = await res.json();
            thinkingIndicators.forEach(t => t.remove());

            if (res.ok && data.status === "success") {
                if (data.active_speaking_language) {
                    activeSpeakingLanguage = data.active_speaking_language;
                    localStorage.setItem("krishimitra_speaking_lang", activeSpeakingLanguage);
                    syncLanguageUI();
                }

                appendMessage("bot", {
                    kannada_reply: data.kannada_reply,
                    english_reply: data.english_reply,
                    intent: data.intent,
                    visual_aid: data.visual_aid
                });

                if (data.total_memory) {
                    updateMemoryBadges(data.total_memory);
                }

                // Strictly speak in ONLY the 1 locked active language until user asks for a change
                const autoSpeak = checkAutoSpeak ? checkAutoSpeak.checked : true;
                if (autoSpeak) {
                    if (activeSpeakingLanguage === "English") {
                        playAudioOutput(data.audio_base64, data.english_reply, "en-IN");
                    } else {
                        playAudioOutput(data.audio_base64, data.kannada_reply, "kn-IN");
                    }
                }
            } else {
                throw new Error(data.error || "Message delivery failed");
            }
        } catch (err) {
            console.error("Chat error:", err);
            thinkingIndicators.forEach(t => t.remove());
            appendMessage("bot", {
                kannada_reply: "ಕ್ಷಮಿಸಿ, ದೋಷ ಸಂಭವಿಸಿದೆ. ದಯವಿಟ್ಟು ಇನ್ನೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.",
                english_reply: `Sorry, an error occurred: ${err.message}. Please try again.`
            });
        }
    }

    // --- Onboarding Initial Greeting Flow ---
    async function triggerOnboardingGreeting() {
        const speaker = (floatingVoiceSpeaker && floatingVoiceSpeaker.value) ? floatingVoiceSpeaker.value : (selectVoiceSpeaker ? selectVoiceSpeaker.value : "kavya");
        const pace = rangePace ? parseFloat(rangePace.value) : 1.0;

        try {
            const res = await fetch("/api/chat/onboarding", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    session_id: sessionId,
                    voice_speaker: speaker,
                    voice_pace: pace,
                    preferred_language: activeSpeakingLanguage
                })
            });

            if (res.ok) {
                const data = await res.json();
                appendMessage("bot", {
                    kannada_reply: data.kannada_reply,
                    english_reply: data.english_reply,
                    intent: "onboarding",
                    visual_aid: data.visual_aid
                });

                const autoSpeak = checkAutoSpeak ? checkAutoSpeak.checked : true;
                if (autoSpeak) {
                    if (activeSpeakingLanguage === "English") {
                        playAudioOutput(data.audio_english_base64 || data.audio_base64, data.english_reply, "en-IN");
                    } else {
                        playAudioOutput(data.audio_kannada_base64 || data.audio_base64, data.kannada_reply, "kn-IN");
                    }
                }
            }
        } catch (err) {
            console.warn("Onboarding greeting fetch error:", err);
            appendMessage("bot", {
                kannada_reply: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಕೃಷಾಂಕುರ AI ಧ್ವನಿ ಸಹಾಯಕ. ಮಾರುಕಟ್ಟೆ ದರಗಳು, ಬೆಳೆ ಸಲಹೆ, ಮಣ್ಣಿನ ಮಾಹಿತಿ ಅಥವಾ ಹವಾಮಾನದ ಬಗ್ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ. ಮಾತನಾಡಲು ಕೆಳಗಿನ ಮೈಕ್ ಒತ್ತಿರಿ!",
                english_reply: "Hello! I am your Krishankura AI Voice Assistant. Ask me any question regarding APMC market prices, crop suitability, soil health, or weather. Tap the mic to speak!"
            });
        }
    }

    // --- Floating Panel Toggle Controls ---
    function toggleFloatingVoiceWidget(forceOpen = null) {
        if (!floatingVoicePanel) return;
        const shouldOpen = (forceOpen !== null) ? forceOpen : !floatingVoicePanel.classList.contains("active");
        if (shouldOpen) {
            floatingVoicePanel.classList.add("active");
            if (floatingFabCallout) floatingFabCallout.style.display = "none";
            setTimeout(() => {
                if (inputFloatingChat) inputFloatingChat.focus();
                if (floatingChatStream) floatingChatStream.scrollTop = floatingChatStream.scrollHeight;
            }, 120);
        } else {
            floatingVoicePanel.classList.remove("active");
        }
    }
    window.toggleFloatingVoiceWidget = toggleFloatingVoiceWidget;

    if (floatingVoiceFab) {
        floatingVoiceFab.addEventListener("click", () => toggleFloatingVoiceWidget());
    }
    if (floatingFabCallout) {
        floatingFabCallout.addEventListener("click", () => toggleFloatingVoiceWidget(true));
    }
    if (btnFloatingClose) {
        btnFloatingClose.addEventListener("click", () => toggleFloatingVoiceWidget(false));
    }
    if (btnFloatingExpand) {
        btnFloatingExpand.addEventListener("click", () => {
            toggleFloatingVoiceWidget(false);
            if (typeof window.navigateToPage === "function") {
                window.navigateToPage("page-chatbot");
            }
        });
    }

    // --- Floating Quick Suggestion Chips ---
    floatingQuickChips.forEach(chip => {
        chip.addEventListener("click", () => {
            const prompt = chip.dataset.prompt;
            if (prompt) {
                sendMessage(prompt);
            }
        });
    });

    // --- Event Listeners for Full Page & Floating Inputs ---
    if (btnSendChat) {
        btnSendChat.addEventListener("click", () => sendMessage());
    }
    if (inputUserChat) {
        inputUserChat.addEventListener("keypress", (e) => {
            if (e.key === "Enter") sendMessage();
        });
    }

    if (btnSendFloatingChat) {
        btnSendFloatingChat.addEventListener("click", () => sendMessage());
    }
    if (inputFloatingChat) {
        inputFloatingChat.addEventListener("keypress", (e) => {
            if (e.key === "Enter") sendMessage();
        });
    }

    // Quick suggestion prompt chips on the main chatbot page
    document.querySelectorAll(".quick-chips-wrapper .quick-prompt-chip").forEach(btn => {
        btn.addEventListener("click", () => {
            const prompt = btn.dataset.prompt;
            if (prompt) {
                sendMessage(prompt);
            }
        });
    });

    // Refresh Assistant Memory from SQLite
    async function refreshAssistantMemory() {
        try {
            const res = await fetch(`/api/chat/history?session_id=${sessionId}`);
            if (res.ok) {
                const data = await res.json();
                if (data.memory) {
                    updateMemoryBadges(data.memory);
                }
            }
        } catch (e) {
            console.warn("Could not refresh memory:", e);
        }
    }

    // Initial memory refresh
    refreshAssistantMemory();

    // Start Onboarding Greeting on launch
    triggerOnboardingGreeting();
});
