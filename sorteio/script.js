"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const NOTAS = [5, 10, 20, 50, 100];
  const eur = n => n.toLocaleString("pt-PT", {style: "currency", currency: "EUR"});
  const inteiro = v => /^\d+$/.test(String(v).trim()) ? parseInt(v, 10) : NaN;
  const st = {saldo: 0, secreto: null, dicas: true, tent: 0, ativo: false, fim: false};

  function criaNotas(destino, aoClicar) {
    NOTAS.forEach(v => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "note"; b.dataset.v = v;
      const img = new Image();
      img.src = `images/nota-${v}.png`; img.alt = `Nota de ${v} euros`;
      b.appendChild(img);
      b.addEventListener("click", () => aoClicar(v));
      destino.appendChild(b);
    });
  }

  function atualiza() {
    $("saldo").textContent = eur(st.saldo);
    $("tent").textContent = st.tent;
    $("mystery").textContent = st.fim ? st.secreto : "?";
    $("modoTxt").textContent = st.ativo || st.fim ? (st.dicas ? "Com dicas" : "Sem dicas") : "—";
    ["palpite", "valor", "bBet", "bClear"].forEach(i => $(i).disabled = st.fim);
    document.querySelectorAll("#betNotes .note").forEach(b => b.disabled = st.fim);
    const emJogo = st.ativo && !st.fim;
    ["nome", "mDicas", "mSem", "bStart"].forEach(i => $(i).disabled = emJogo);
  }

  function carrega(v) {
    $("eSaldo").textContent = "";
    if (!Number.isInteger(v) || v < 1 || v > 1000) { $("eSaldo").textContent = "Indica um valor inteiro entre 1 € e 1000 €."; return; }
    st.saldo += v; $("outro").value = ""; atualiza();
  }

  const fundo = c => { document.body.className = c || ""; };

  function addLinha(pal, ap, ok, dica) {
    $("vazio")?.remove();
    const tr = document.createElement("tr");
    [st.tent, pal, eur(ap), ok ? "Acertou ✔" : "Falhou ✘", dica, eur(st.saldo)].forEach((t, i) => {
      const td = document.createElement("td");
      td.textContent = t;
      if (i === 3) td.className = ok ? "w" : "l";
      tr.appendChild(td);
    });
    $("log").appendChild(tr);
  }

  $("fSaldo").addEventListener("submit", e => { e.preventDefault(); carrega(inteiro($("outro").value)); });
  $("bClear").addEventListener("click", () => { $("valor").value = ""; });

  $("fStart").addEventListener("submit", e => {
    e.preventDefault();
    const nome = $("nome").value.trim();
    if (nome.length < 2) { $("eStart").textContent = "Indica o teu nome (mínimo 2 letras)."; return; }
    $("eStart").textContent = "";
    Object.assign(st, {secreto: Math.floor(Math.random() * 10) + 1, dicas: $("mDicas").checked, tent: 0, ativo: true, fim: false});
    $("log").innerHTML = '<tr id="vazio"><td colspan="6">Sem apostas ainda.</td></tr>';
    $("chequeBox").hidden = true;
    $("cNome").textContent = nome;
    fundo(null);
    $("msg").textContent = "Número sorteado! Faz a tua aposta.";
    $("eBet").textContent = "";
    atualiza();
  });

  $("fBet").addEventListener("submit", e => {
    e.preventDefault();
    const erro = $("eBet");
    erro.textContent = "";
    if (st.fim) return;
    if (!st.ativo) { erro.textContent = "Primeiro sorteia o número (passo 1)."; return; }
    if (st.saldo <= 0) { erro.textContent = "Sem saldo! Carrega a carteira (passo 2)."; return; }
    const pal = inteiro($("palpite").value), ap = inteiro($("valor").value);
    if (!(pal >= 1 && pal <= 10)) { erro.textContent = "O palpite tem de ser um inteiro entre 1 e 10."; return; }
    if (!(ap >= 1)) { erro.textContent = "A aposta tem de ser um inteiro de pelo menos 1 €."; return; }
    if (ap > st.saldo) { erro.textContent = `Aposta superior ao saldo (${eur(st.saldo)}).`; return; }

    st.tent++;
    if (pal === st.secreto) {
      const ganho = st.dicas ? ap * 0.9 : ap;
      st.saldo += ganho; st.fim = true;
      addLinha(pal, ap, true, "—");
      fundo("win");
      $("msg").textContent = `🎉 Acertaste! Era o ${st.secreto}. Ganhaste ${eur(ganho)}${st.dicas ? " (−10% por usar dicas)" : ""}. Fim de jogo!`;
      $("cValor").textContent = eur(ganho);
      $("cData").textContent = new Date().toLocaleDateString("pt-PT");
      $("chequeBox").hidden = false;
    } else {
      st.saldo -= ap;
      const dica = st.dicas ? (st.secreto > pal ? "Maior ▲" : "Menor ▼") : "—";
      addLinha(pal, ap, false, dica);
      fundo("lose");
      $("msg").textContent = st.dicas ? `Falhaste! O número é ${st.secreto > pal ? "maior" : "menor"} que ${pal}.` : "Falhaste! Tenta outra vez.";
      if (st.saldo <= 0) erro.textContent = "Ficaste sem saldo. Carrega a carteira para continuar.";
      $("valor").value = "";
    }
    atualiza();
  });

  $("bNovo").addEventListener("click", () => {
    Object.assign(st, {ativo: false, fim: false, secreto: null, tent: 0});
    fundo(null);
    $("chequeBox").hidden = true;
    $("palpite").value = ""; $("valor").value = "";
    $("msg").textContent = "Sorteia um novo número para jogar outra vez.";
    atualiza();
    window.scrollTo({top: 0, behavior: "smooth"});
  });

  criaNotas($("topNotes"), carrega);
  criaNotas($("betNotes"), v => {
    if (st.saldo <= 0) { $("eBet").textContent = "Sem saldo! Carrega a carteira (passo 2)."; return; }
    $("eBet").textContent = "";
    $("valor").value = Math.min((inteiro($("valor").value) || 0) + v, Math.floor(st.saldo));
  });
  $("msg").textContent = "Começa por sortear o número (1) e carregar saldo (2).";
  atualiza();
})();
