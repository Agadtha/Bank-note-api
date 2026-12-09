const form = document.querySelector("#prediction-form");
const fieldset = form.querySelector("fieldset");
const inputs = [...form.querySelectorAll('input[type="number"]')];
const presetButtons = [...document.querySelectorAll("[data-preset]")];
const resetButton = document.querySelector("#reset-btn");

const resultCard = document.querySelector("#prediction-status");
const resultBadge = document.querySelector("#result-badge");
const resultConfidence = document.querySelector("#result-confidence");
const resultTitle = document.querySelector("#result-title");
const resultDesc = document.querySelector("#result-desc");
const probList = document.querySelector("#prob-list");
const probGenuineVal = document.querySelector("#prob-genuine-val");
const probGenuineBar = document.querySelector("#prob-genuine-bar");
const probCounterfeitVal = document.querySelector("#prob-counterfeit-val");
const probCounterfeitBar = document.querySelector("#prob-counterfeit-bar");

function clearStatus() {
    resultCard.hidden = true;
    resultCard.dataset.result = "";
    resultBadge.textContent = "";
    resultConfidence.textContent = "";
    resultTitle.textContent = "";
    resultDesc.textContent = "";
    probList.hidden = true;
    probGenuineBar.style.width = "0%";
    probCounterfeitBar.style.width = "0%";
}

function showMessage({ state, badge, title, desc, confidence = "", probabilities = null }) {
    resultCard.hidden = false;
    resultCard.dataset.result = state;
    resultBadge.textContent = badge;
    resultTitle.textContent = title;
    resultDesc.textContent = desc;
    resultConfidence.textContent = confidence;

    if (Array.isArray(probabilities) && probabilities.length >= 2) {
        const genuinePct = Math.max(0, Math.min(100, Number(probabilities[0]) * 100));
        const counterfeitPct = Math.max(0, Math.min(100, Number(probabilities[1]) * 100));
        probGenuineVal.textContent = `${genuinePct.toFixed(1)}%`;
        probCounterfeitVal.textContent = `${counterfeitPct.toFixed(1)}%`;
        probGenuineBar.style.width = `${genuinePct.toFixed(1)}%`;
        probCounterfeitBar.style.width = `${counterfeitPct.toFixed(1)}%`;
        probList.hidden = false;
    } else {
        probList.hidden = true;
    }
}

function fillPreset(button) {
    for (const input of inputs) {
        const value = button.dataset[input.name];
        if (value !== undefined) {
            input.value = value;
        }
    }
    clearStatus();
}

for (const button of presetButtons) {
    button.addEventListener("click", () => fillPreset(button));
}

resetButton?.addEventListener("click", () => {
    form.reset();
    clearStatus();
    inputs[0]?.focus();
});

form.addEventListener("input", clearStatus);

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const features = {};

    for (const input of inputs) {
        if (!Number.isFinite(input.valueAsNumber)) {
            showMessage({
                state: "error",
                badge: "Validasi",
                title: "Input belum lengkap",
                desc: `Masukkan angka yang valid untuk field ${input.name}.`,
            });
            input.focus();
            return;
        }
        features[input.name] = input.valueAsNumber;
    }

    fieldset.disabled = true;
    showMessage({
        state: "loading",
        badge: "Memproses",
        title: "Memeriksa data…",
        desc: "Mengirim nilai fitur ke model KNN.",
    });

    try {
        const response = await fetch(form.getAttribute("action"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(features),
        });

        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload) {
            throw new Error(payload?.error || "Permintaan prediksi gagal");
        }

        const { prediction, probabilities } = payload;
        const hasProba = Array.isArray(probabilities) && probabilities.length >= 2;
        const activeConf = hasProba ? `Keyakinan ${(Number(probabilities[prediction]) * 100).toFixed(1)}%` : "";

        if (prediction === 0) {
            showMessage({
                state: "genuine",
                badge: "Terverifikasi",
                title: "Hasil Prediksi: Asli",
                desc: "Pola fitur wavelet cocok dengan uang kertas asli pada model.",
                confidence: activeConf,
                probabilities,
            });
        } else if (prediction === 1) {
            showMessage({
                state: "counterfeit",
                badge: "Peringatan",
                title: "Hasil Prediksi: Tidak Asli",
                desc: "Pola fitur wavelet mengindikasikan uang kertas tidak asli / palsu.",
                confidence: activeConf,
                probabilities,
            });
        } else {
            throw new Error("Respons prediksi tidak valid");
        }
    } catch (error) {
        showMessage({
            state: "error",
            badge: "Gagal",
            title: "Prediksi gagal",
            desc: error?.message || "Terjadi kendala saat menghubungi server. Coba lagi.",
        });
    } finally {
        fieldset.disabled = false;
    }
});
