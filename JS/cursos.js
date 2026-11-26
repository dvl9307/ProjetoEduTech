
/* ============================================
1) PEGAR OS ELEMENTOS NO HTML
=============================================
*/

// Onde os cards vão aparecer
const listaCursos = document.querySelector("#listaCursos");

// Campo de busca
const buscaCursos = document.querySelector("#buscaCursos");


/* ============================================
2) CRIAR UMA VARIÁVEL PARA GUARDAR OS CURSOS
=============================================
*/

let cursos = []; // Aqui vai ficar a lista carregada do JSON


/* ============================================
3) FUNÇÃO PARA CARREGAR O JSON
=============================================
*/

async function carregarCursos() {

    const resposta = await fetch("../DATA/cursos.json");

    cursos = await resposta.json();

    console.log(cursos);

    renderizarCursos(cursos);
}


/* ============================================
4) FUNÇÃO PARA CRIAR OS CARDS NA TELA (DOM)
=============================================
*/

function renderizarCursos(lista) {

    // Limpa o conteúdo antes de desenhar de novo
    listaCursos.innerHTML = "";

    // Para cada curso da lista, cria um card
    lista.forEach((curso) => {

        // Cria um elemento HTML <div>
        const card = document.createElement("div");

        // Coloca uma classe para o CSS estilizar
        card.classList.add("card-curso");

        // Coloca o conteúdo dentro do card de curso
        card.innerHTML = `
            <a class="curso "href="../PAGES/detalhes-curso.html">
            <h3>${curso.titulo}</h3>

            <img src="${curso.img}" alt="${curso.titulo}">

            <p>${curso.descricao}</p>

            <p><strong>CH:</strong> ${curso.cargaHoraria}h</p>
             </a>

            <button class="detalhes">Ver detalhes</button>
           
        `;

        // Coloca o card dentro da lista de cursos
        listaCursos.appendChild(card);

       
    

       
 
        });

    };




/* ============================================
5) BUSCA: FILTRAR A LISTA QUANDO DIGITAR
=============================================
*/

buscaCursos.addEventListener("input", function() {

    // Pega o texto digitado e transforma em minúsculo
    const textoBusca = buscaCursos.value.toLowerCase();

    // Filtra os cursos pelo título
    const cursosFiltrados = cursos.filter((curso) =>
        curso.titulo.toLowerCase().includes(textoBusca)
    );

    // Exibe somente os cursos encontrados
    renderizarCursos(cursosFiltrados);

});


/* ============================================
6) INICIAR O PROGRAMA
=============================================
*/

carregarCursos();
