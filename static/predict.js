const form = document.querySelector("#prediction-form");
const status = document.querySelector("#prediction-status");
const fieldset = form.querySelector("fieldset");
const inputs = [...form.querySelectorAll('input[type="number"]')];

function showStatus(message, result = "") {
    status.textContent = message;
    status.dataset.result = result;
}

form.addEventListener("input", () => showStatus(""));

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const features = {};
    for (const input of inputs) {
        if (!Number.isFinite(input.valueAsNumber)) {
            showStatus("Masukkan empat angka yang valid.", "error");
            input.focus();
            return;
        }
        features[input.name] = input.valueAsNumber;
    }

    fieldset.disabled = true;
    showStatus("Memeriksa data…");

    try {
        const response = await fetch(form.getAttribute("action"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(features),
        });
        if (!response.ok) {
            throw new Error("Permintaan prediksi gagal");
        }

        const { prediction } = await response.json();
        if (prediction === 0) {
            showStatus("Hasil prediksi: Asli", "genuine");
        } else if (prediction === 1) {
            showStatus("Hasil prediksi: Tidak", "counterfeit");
        } else {
            throw new Error("Respons prediksi tidak valid");
        }
    } catch {
        showStatus("Prediksi gagal. Coba lagi.", "error");
    } finally {
        fieldset.disabled = false;
    }
});
