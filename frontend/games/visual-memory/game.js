const API = location.origin;
let userId = localStorage.getItem("user_id");

let level = 1;
let moves = 0;
let matched = 0;
let mistakes = 0;
let time = 0;

let first = null;
let second = null;
let timer = null;
let locked = false;

const pictures = [
    "🍎","🍌","🍇","🍊",
    "🍉","🍓","🥭","🥕"
];

const $ = id => document.getElementById(id);

async function setupPlayer(){
    if(userId) return userId;

    const response = await fetch(`${API}/guest`, {method:"POST"});
    const data = await response.json();

    if(!response.ok) throw new Error(data.error || "Guest setup failed");

    userId = data.user_id;
    localStorage.setItem("user_id", userId);
    localStorage.setItem("player_name", data.name);

    return userId;
}

function speak(text){
    if (window.Smaran) return Smaran.speak(text);
    if("speechSynthesis" in window){
        speechSynthesis.cancel();
        speechSynthesis.speak(
            new SpeechSynthesisUtterance(text)
        );
    }
}

async function startGame(){

    try{
        await setupPlayer();
    }catch(error){
        console.error(error);
        $("result").innerText = "Unable to start the game right now.";
        return;
    }

    clearInterval(timer);

    moves = 0;
    matched = 0;
    mistakes = 0;
    time = 0;

    first = null;
    second = null;
    locked = true;

    $("moves").innerText = 0;
    $("time").innerText = "0s";
    $("result").innerText = "";
    $("message").innerText =
        "👀 Remember the pictures!";

    $("start").disabled = true;

    const pairCount = Math.min(level + 2,8);

    const selected =
        pictures.slice(0,pairCount);

    const cards =
        [...selected,...selected]
        .sort(() => Math.random() - .5);

    $("board").innerHTML = "";

    cards.forEach(picture => {

        const card =
            document.createElement("button");

        card.className = "card";

        card.innerText = picture;

        card.dataset.picture = picture;

        card.onclick = () => openCard(card);

        $("board").appendChild(card);
    });

    /*
       Show pictures for 2 seconds.
    */
    setTimeout(() => {

        document
        .querySelectorAll(".card")
        .forEach(card => {

            card.innerText = "?";
        });

        locked = false;

        $("message").innerText =
            "🧠 Find the matching pictures!";

        startTimer();

    },2000);
}

function startTimer(){

    timer = setInterval(() => {

        time++;

        $("time").innerText =
            time + "s";

    },1000);
}

function openCard(card){

    if(
        locked ||
        card === first ||
        card.classList.contains("done")
    ){
        return;
    }

    card.classList.add("open");

    card.innerText =
        card.dataset.picture;

    if(!first){

        first = card;

        return;
    }

    second = card;

    moves++;

    $("moves").innerText = moves;

    locked = true;

    if(
        first.dataset.picture ===
        second.dataset.picture
    ){

        first.classList.add("done");
        second.classList.add("done");

        matched++;

        first = null;
        second = null;

        locked = false;

        if(
            matched ===
            Math.min(level + 2,8)
        ){
            finishGame();
        }

    }else{

        mistakes++;

        setTimeout(() => {

            first.innerText = "?";
            second.innerText = "?";

            first.classList.remove("open");
            second.classList.remove("open");

            first = null;
            second = null;

            locked = false;

        },700);
    }
}

async function finishGame(){

    clearInterval(timer);

    locked = true;

    const total =
        Math.min(level + 2,8);

    const accuracy =
        moves
        ? Math.round((matched / moves) * 100)
        : 0;

    const score =
        Math.max(0,100 - mistakes * 5);

    $("result").innerHTML =
        `🎉 Great job!<br>
        Score: ${score}<br>
        Accuracy: ${accuracy}%<br>
        Mistakes: ${mistakes}<br>
        Time: ${time}s<br><br>
        Saving your result...`;

    try{

        const saveResponse = await fetch(`${API}/game-sessions`,{

            method:"POST",

            headers:{
                "Content-Type":
                "application/json"
            },

            body:JSON.stringify({

                user_id:Number(userId),

                game_name:"Visual Memory",

                score:score,

                accuracy:accuracy,

                time_taken:time,

                mistakes:mistakes,

                difficulty_level:level
            })
        });

        if(!saveResponse.ok){
            throw new Error("Could not save this game");
        }

        const response =
            await fetch(
                `${API}/adaptive/recommend`,
                {
                    method:"POST",
                    headers:{
                        "Content-Type":
                        "application/json"
                    },
                    body:JSON.stringify({

                        accuracy:accuracy,

                        mistakes:mistakes,

                        time_taken:time,

                        score:score,

                        current_level:level
                    })
                }
            );

        if(response.ok){

            const data =
                await response.json();

            level =
                Number(
                    data.recommended_level
                ) || level;

            $("level").innerText = level;
        }

        $("result").innerHTML =
            `🎉 Great job!<br>
            Score: ${score}<br>
            Accuracy: ${accuracy}%<br>
            Mistakes: ${mistakes}<br>
            Time: ${time}s<br><br>

            🤖 Next Difficulty:
            Level ${level}<br><br>

            <a href="../../player/progress/index.html">
            📊 View Progress
            </a>`;

    }catch(error){

        console.error(error);

        $("result").innerText =
            "⚠️ Game finished, but result could not be saved.";
    }

    $("start").disabled = false;
}

// Preserve the current game state while replacing any instructional copy.
window.addEventListener("smaran-language", () => {
    if (!$("start").disabled) $("message").innerText = Smaran.t("pressStart");
});
