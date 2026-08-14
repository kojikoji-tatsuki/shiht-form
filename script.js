const startTime = 9 * 60 + 30;
const endTime = 13 * 60 + 30;
const interval = 15;

const choices = ["◎", "○", "△", "×"];

const table = document.getElementById("shift-table");
const result = document.getElementById("result");

// Google Apps Scriptの送信先
const GAS_URL =
    "https://script.google.com/macros/s/AKfycbxy4KVjU7K1nYOo8oFdCKBSd5ahYfQewoigkerZgydkZb1LHl3hgV3SdV0NO4nNV4Mm/exec";


// ==========================
// 時間枠を作成
// ==========================

for (let time = startTime; time < endTime; time += interval) {

    const startHour = Math.floor(time / 60);
    const startMinute = time % 60;

    const nextTime = time + interval;
    const endHour = Math.floor(nextTime / 60);
    const endMinute = nextTime % 60;

    const row = document.createElement("div");
    row.className = "shift-row";

    const timeLabel = document.createElement("div");
    timeLabel.className = "time";

    timeLabel.textContent =
        `${startHour}:${String(startMinute).padStart(2, "0")}～` +
        `${endHour}:${String(endMinute).padStart(2, "0")}`;

    row.appendChild(timeLabel);


    // ◎ ○ △ × のボタン
    choices.forEach(choice => {

        const button = document.createElement("button");

        button.className = "choice";
        button.textContent = choice;

        button.addEventListener("click", () => {

            row.querySelectorAll(".choice").forEach(btn => {
                btn.classList.remove("selected");
            });

            button.classList.add("selected");
        });

        row.appendChild(button);
    });

    table.appendChild(row);
}


// ==========================
// 「希望を確認する」
// ==========================

document.getElementById("submit-button").addEventListener("click", () => {

    const name = document.getElementById("name").value.trim();

    if (name === "") {
        alert("名前を入力してください！");
        return;
    }


    const rows = document.querySelectorAll(".shift-row");

    let resultHTML = `
        <div class="result-box">

            <h2>入力内容の確認</h2>

            <p>
                <strong>名前：</strong>${name}
            </p>

            <ul>
    `;


    rows.forEach(row => {

        const time = row.querySelector(".time").textContent;
        const selected = row.querySelector(".choice.selected");

        const choice = selected
            ? selected.textContent
            : "未選択";

        resultHTML += `
            <li>
                ${time}
                <strong>${choice}</strong>
            </li>
        `;
    });


    resultHTML += `
            </ul>

            <button id="send-button">
                この内容で送信
            </button>

            <button id="back-button">
                入力画面に戻る
            </button>

        </div>
    `;


    result.innerHTML = resultHTML;

    result.scrollIntoView({
        behavior: "smooth"
    });


    // ==========================
    // 「この内容で送信」
    // ==========================

    document.getElementById("send-button").addEventListener("click", async () => {

        const shifts = [];

        rows.forEach(row => {

            const time = row.querySelector(".time").textContent;
            const selected = row.querySelector(".choice.selected");

            shifts.push({
                time: time,
                choice: selected
                    ? selected.textContent
                    : "未選択"
            });
        });


        const data = {
            name: name,
            shifts: shifts
        };


        // 送信中表示
        result.innerHTML = `
            <div class="result-box success">
                <h2>送信中...</h2>
                <p>しばらくお待ちください。</p>
            </div>
        `;


        try {

            await fetch(GAS_URL, {
                method: "POST",
                mode: "no-cors",
                headers: {
                    "Content-Type": "text/plain"
                },
                body: JSON.stringify(data)
            });


            // 送信完了
            result.innerHTML = `
                <div class="result-box success">
                    <h2>送信完了！</h2>

                    <p>
                        ${name}さんの希望を受け付けました。
                    </p>

                    <p>
                        ご協力ありがとうございました。
                    </p>
                </div>
            `;

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });


        } catch (error) {

            console.error(error);

            result.innerHTML = `
                <div class="result-box">
                    <h2>送信に失敗しました</h2>

                    <p>
                        通信エラーが発生しました。
                    </p>

                    <button id="back-button">
                        入力画面に戻る
                    </button>
                </div>
            `;

            document.getElementById("back-button").addEventListener("click", () => {
                result.innerHTML = "";
            });
        }
    });


    // ==========================
    // 「入力画面に戻る」
    // ==========================

    document.getElementById("back-button").addEventListener("click", () => {

        result.innerHTML = "";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

});