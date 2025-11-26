'use strict'; 


const tela = document.getElementById('gameCanvas'); 
const pincel = tela.getContext('2d'); 

const botaoIniciar = document.getElementById('startBtn');
const botaoPausar = document.getElementById('pauseBtn');
const botaoReiniciar = document.getElementById('restartBtn');
const seletorDificuldade = document.getElementById('difficulty');
const placarElemento = document.getElementById('score');
const recordeElemento = document.getElementById('highscore');
const textoOverlay = document.getElementById('overlayText');
const overlay = document.getElementById('overlay');

const botoesMobile = document.querySelectorAll('.btn-dir'); 


const TAMANHO_BLOCO = 20; 
const COLUNAS = Math.floor(tela.width / TAMANHO_BLOCO);
const LINHAS = Math.floor(tela.height / TAMANHO_BLOCO);

let cobra;           
let direcao;         
let proximaDirecao;  
let comida;          
let pontuacao = 0;   
let recorde = 0;     
let intervaloJogo = null;
let rodando = false; 
let velocidade = parseInt(seletorDificuldade.value); 



function iniciar() {

  recorde = parseInt(localStorage.getItem('minhoquinhaRecorde') || '0');
  recordeElemento.textContent = recorde;

  reiniciarJogo();
  desenhar();
  mostrarOverlay('Pronto! Clique em Iniciar');
}



function reiniciarJogo() {
  const inicioX = Math.floor(COLUNAS / 2);
  const inicioY = Math.floor(LINHAS / 2);
  
  cobra = [
    { x: inicioX, y: inicioY },
    { x: inicioX - 1, y: inicioY },
    { x: inicioX - 2, y: inicioY }
  ];

  direcao = { x: 1, y: 0 }; 
  proximaDirecao = { ...direcao };
  posicionarComida();
  pontuacao = 0;
  placarElemento.textContent = pontuacao;
  rodando = false;
  clearInterval(intervaloJogo);
}



function posicionarComida() {
  while (true) {
    const x = Math.floor(Math.random() * COLUNAS);
    const y = Math.floor(Math.random() * LINHAS);

    if (!cobra.some(parte => parte.x === x && parte.y === y)) {
      comida = { x, y };
      break;
    }
  }
}



function iniciarJogo() {
  if (rodando) return; 
  rodando = true;

  overlay.style.pointerEvents = 'none';
  esconderOverlay();
  velocidade = parseInt(seletorDificuldade.value);

  const intervaloMs = Math.round(1000 / velocidade);
  intervaloJogo = setInterval(tick, intervaloMs);

  textoOverlay.textContent = 'Jogo em andamento';
}



function pausarJogo() {
  if (!rodando) {
    mostrarOverlay('Pausado');
    return;
  }
  rodando = false;
  clearInterval(intervaloJogo);
  mostrarOverlay('Pausado');
}



function reiniciarPartida() {
  reiniciarJogo();
  iniciarJogo();
}



function tick() {


  if ((proximaDirecao.x !== -direcao.x || proximaDirecao.y !== -direcao.y)) {
    direcao = { ...proximaDirecao };
  }


  const cabeca = { x: cobra[0].x + direcao.x, y: cobra[0].y + direcao.y };


  if (cabeca.x < 0 || cabeca.x >= COLUNAS || cabeca.y < 0 || cabeca.y >= LINHAS) {
    fimDeJogo();
    return;
  }


  if (cobra.some(parte => parte.x === cabeca.x && parte.y === cabeca.y)) {
    fimDeJogo();
    return;
  }


  cobra.unshift(cabeca);


  if (cabeca.x === comida.x && cabeca.y === comida.y) {
    pontuacao += 10;
    placarElemento.textContent = pontuacao;
    posicionarComida();


    clearInterval(intervaloJogo);
    const novoIntervalo = Math.round(1000 / velocidade);
    intervaloJogo = setInterval(tick, novoIntervalo);
  } else {
    cobra.pop(); 
  }

  desenhar();
}



function fimDeJogo() {
  clearInterval(intervaloJogo);
  rodando = false;
  mostrarOverlay('Fim de jogo – Clique em Reiniciar');


  if (pontuacao > recorde) {
    recorde = pontuacao;
    localStorage.setItem('minhoquinhaRecorde', recorde);
    recordeElemento.textContent = recorde;
    textoOverlay.textContent = 'Novo recorde! Parabéns!';
  }
}



function desenhar() {

  pincel.clearRect(0, 0, tela.width, tela.height);


  pincel.lineWidth = 1;
  pincel.strokeStyle = 'rgba(255,255,255,0.02)';
  for (let i = 0; i <= COLUNAS; i++) {
    pincel.beginPath();
    pincel.moveTo(i * TAMANHO_BLOCO, 0);
    pincel.lineTo(i * TAMANHO_BLOCO, tela.height);
    pincel.stroke();
  }
  for (let j = 0; j <= LINHAS; j++) {
    pincel.beginPath();
    pincel.moveTo(0, j * TAMANHO_BLOCO);
    pincel.lineTo(tela.width, j * TAMANHO_BLOCO);
    pincel.stroke();
  }


  desenharQuadrado(comida.x, comida.y, TAMANHO_BLOCO, '#ff0000ff', 4);


  for (let i = cobra.length - 1; i >= 0; i--) {
    const parte = cobra[i];
    const ehCabeca = i === 0;
    const cor = ehCabeca ? '#00ffbf' : '#00d1b2';
    desenharQuadrado(parte.x, parte.y, TAMANHO_BLOCO, cor, ehCabeca ? 6 : 0);
  }
}



function desenharQuadrado(cx, cy, tamanho, cor, bordaArred = 0) {
  const x = cx * tamanho;
  const y = cy * tamanho;
  const raio = Math.min(bordaArred, tamanho / 2);

  pincel.fillStyle = cor;
  if (raio > 0) {
    arredondarRetangulo(pincel, x + 2, y + 2, tamanho - 4, tamanho - 4, raio);
    pincel.fill();
  } else {
    pincel.fillRect(x + 2, y + 2, tamanho - 4, tamanho - 4);
  }
}



function arredondarRetangulo(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}



window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') definirDirecao(0, -1);
  if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') definirDirecao(0, 1);
  if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') definirDirecao(-1, 0);
  if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') definirDirecao(1, 0);


  if (e.key === ' ') rodando ? pausarJogo() : iniciarJogo();
});



function definirDirecao(x, y) {
  if (direcao.x === -x && direcao.y === -y) return; 
  proximaDirecao = { x, y };
}



botaoIniciar.addEventListener('click', iniciarJogo);
botaoPausar.addEventListener('click', pausarJogo);
botaoReiniciar.addEventListener('click', reiniciarPartida);

seletorDificuldade.addEventListener('change', () => {
  velocidade = parseInt(seletorDificuldade.value);
  if (rodando) {
    clearInterval(intervaloJogo);
    const novoIntervalo = Math.round(1000 / velocidade);
    intervaloJogo = setInterval(tick, novoIntervalo);
  }
});


botoesMobile.forEach(botao => {
  botao.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const direcaoAtrib = botao.getAttribute('data-dir');
    direcaoMobile(direcaoAtrib);
  });
  botao.addEventListener('mousedown', () => {
    const direcaoAtrib = botao.getAttribute('data-dir');
    direcaoMobile(direcaoAtrib);
  });
});

function direcaoMobile(d) {
  switch (d) {
    case 'up': definirDirecao(0, -1); break;
    case 'down': definirDirecao(0, 1); break;
    case 'left': definirDirecao(-1, 0); break;
    case 'right': definirDirecao(1, 0); break;
  }
}



function mostrarOverlay(texto) {
  overlay.style.pointerEvents = 'auto';
  textoOverlay.textContent = texto;
  overlay.style.display = 'flex';
}

function esconderOverlay() {
  overlay.style.pointerEvents = 'none';
  overlay.style.display = 'none';
}



window.addEventListener('resize', desenhar);



iniciar();