let balance = 1000; // Free ₱1000 welcome bonus for PH users
let investedTotal = 0;
let portfolio = { BTC: 0, ETH: 0, AXS: 0, PHPC: 0 };
let historyList = [];

// Prices in PESO
let coins = [
  { symbol: "BTC", name: "Bitcoin", price: 3650000, oldPrice: 3650000 },
  { symbol: "ETH", name: "Ethereum", price: 196000, oldPrice: 196000 },
  { symbol: "AXS", name: "Axie Infinity (Pinoy Coin)", price: 420, oldPrice: 420 },
  { symbol: "PHPC", name: "PH Peso Coin", price: 56.50, oldPrice: 56.50 }
];

function peso(n){
  return "₱" + n.toLocaleString("en-PH", {minimumFractionDigits: 2, maximumFractionDigits: 2});
}

// PH ONLY CHECK - Ito yung nagba-block ng ibang bansa
function verifyPH(){
  let name = document.getElementById("fullName").value.trim();
  let phone = document.getElementById("phone").value.trim();
  let loc = document.getElementById("location").value;
  let msg = document.getElementById("verifyMsg");

  if(name === "" || phone === ""){
    msg.innerText = "❌ Lagyan mo muna Name at Number!";
    msg.style.color = "#ff4757"; return;
  }
  // Check kung PH number: 09... or +63... at 11 digits
  let clean = phone.replace("+63","0").replace(/\s/g,"");
  if(!clean.startsWith("09") || clean.length !== 11){
    msg.innerText = "❌ Invalid! Dapat PH number lang: 09XXXXXXXXX";
    msg.style.color = "#ff4757"; return;
  }
  if(loc === "Outside Philippines"){
    msg.innerText = "⛔ SORRY! Philippines Only lang ang app na to.";
    msg.style.color = "#ff4757"; return;
  }
  // PASSED - PH Verified!
  document.getElementById("verifyScreen").style.display = "none";
  document.getElementById("mainApp").style.display = "block";
  document.getElementById("userName").innerText = name;
  document.getElementById("userLoc").innerText = loc;
  addHistory("🇵🇭 Welcome Bonus: +₱1,000.00 for PH User");
  renderAll();
}

function deposit(){
  let method = document.getElementById("depositMethod").value;
  let amt = parseFloat(document.getElementById("depositAmount").value);
  let msg = document.getElementById("depositMsg");
  if(!amt || amt < 50){
    msg.innerText = "❌ Minimum deposit is ₱50"; msg.style.color="#ff4757"; return;
  }
  if(amt > 50000){
    msg.innerText = "❌ Max deposit per transaction ₱50,000 (PH Limit)"; msg.style.color="#ff4757"; return;
  }
  balance += amt;
  investedTotal += amt;
  msg.innerText = "✅ Success! Nag-invest ka ng " + peso(amt) + " via " + method;
  msg.style.color = "#2ecc71";
  addHistory("💸 INVEST + " + peso(amt) + " via " + method);
  renderAll();
}

function withdraw(){
  let amt = parseFloat(prompt("Magkano i-withdraw mo to GCash? Current Balance: " + peso(balance)));
  if(!amt || amt <= 0) return;
  if(amt > balance){ alert("Kulang balance mo!"); return; }
  if(amt < 100){ alert("Minimum withdraw ₱100"); return; }
  balance -= amt;
  alert("✅ Withdraw Success! " + peso(amt) + " sent to your GCash. 1-3 mins darating.");
  addHistory("🏧 WITHDRAW - " + peso(amt) + " to GCash");
  renderAll();
}

function renderAll(){
  // Market
  let html = "";
  coins.forEach(c => {
    let change = ((c.price - c.oldPrice)/c.oldPrice*100);
    let cls = change >= 0 ? "up" : "down";
    let arrow = change >= 0 ? "▲" : "▼";
    html += `<div class="coin-card">
      <div class="coin-top"><b>${c.symbol} - ${c.name}</b><span class="price">${peso(c.price)}</span></div>
      <div class="${cls}">${arrow} ${change.toFixed(2)}% | Own: ${portfolio[c.symbol].toFixed(4)}</div>
      <div class="actions">
        <input type="number" id="qty-${c.symbol}" value="1" min="0.01" step="0.01">
        <button class="buy" onclick="buyCoin('${c.symbol}')">BUY</button>
        <button class="sell" onclick="sellCoin('${c.symbol}')">SELL</button>
      </div></div>`;
  });
  document.getElementById("market").innerHTML = html;

  // Portfolio & Profit
  let portValue = 0;
  let myHtml = "";
  coins.forEach(c => {
    let v = portfolio[c.symbol]*c.price;
    portValue += v;
    if(portfolio[c.symbol] > 0) myHtml += `<div class="coin-card">💼 ${c.symbol}: ${portfolio[c.symbol].toFixed(4)} = <b>${peso(v)}</b></div>`;
  });
  if(myHtml === "") myHtml = "<p class='small'>Wala ka pang coins. Bumili ka na!</p>";
  document.getElementById("myCoins").innerHTML = myHtml;
  document.getElementById("balance").innerText = peso(balance);
  document.getElementById("invested").innerText = peso(investedTotal);
  let total = balance + portValue;
  let profit = total - 1000 - investedTotal;
  let pEl = document.getElementById("profit");
  pEl.innerText = (profit>=0?"+":"") + peso(profit);
  pEl.style.color = profit>=0 ? "#2ecc71" : "#ff4757";
}

function addHistory(t){
  historyList.unshift(t);
  document.getElementById("history").innerHTML = historyList.map(h=>`<div>• ${h}</div>`).join("");
}

function buyCoin(sym){
  let coin = coins.find(c=>c.symbol===sym);
  let qty = parseFloat(document.getElementById("qty-"+sym).value);
  let cost = qty*coin.price;
  if(!qty || qty<=0){ alert("Lagay ka ng quantity!"); return; }
  if(cost > balance){ alert("Kulang pera! Kailangan mo " + peso(cost) + ". Mag-deposit ka muna!"); return; }
  balance -= cost; portfolio[sym] += qty;
  addHistory(`✅ BUY ${qty} ${sym} = ${peso(cost)}`);
  renderAll();
}
function sellCoin(sym){
  let coin = coins.find(c=>c.symbol===sym);
  let qty = parseFloat(document.getElementById("qty-"+sym).value);
  if(qty > portfolio[sym]){ alert("Wala kang ganyang kadaming " + sym); return; }
  let gain = qty*coin.price;
  balance += gain; portfolio[sym] -= qty;
  addHistory(`💸 SELL ${qty} ${sym} = ${peso(gain)}`);
  renderAll();
}

// Live Price - Gumagalaw every 3 sec
setInterval(()=>{
  coins.forEach(c=>{
    c.oldPrice = c.price;
    let change = (Math.random()-0.48)*0.05;
    c.price = Math.max(0.01, c.price*(1+change));
  });
  // Update lang pag naka-login na
  if(document.getElementById("mainApp").style.display === "block") renderAll();
}, 3000);