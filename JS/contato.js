// 1 - Pega o formulário pelo ID que colocamos no HTML
const form = document.getElementById("formContato");

// 2 - Fica "ouvindo" o momento em que o usuário clica em "Enviar"
form.addEventListener("submit", async function(event){
    // 3 - Impede que a página recarregue 
    //  (comportamento padrão do form no html)
    event.preventDefault();

    // 4 - Lê o que o usuário digitou em cada campo
    const nome = document.getElementById("nomeContato").value;
    const email = document.getElementById("emailContato").value;
    const mensagem = document.getElementById("mensagemContato").value;

    // 5 - Agrupa os dados em um OBJETO (como uma caixinha organizada)
    const novaMensagem = {nome, email, mensagem};



// 2 - PARTE - ENVIO DOS DADOS PARA O SERVIDOR E RESPOSTA
try {
    // 6 - Envia os dados para servidor usando FETCH
    const resposta = await fetch("http://localhost:3000/contato",{
        method: "POST",    // POST = estamos enviando dados
        headers:{
            "Content-Type": "application/json" // Avisa que o formato é do tipo JSON
        },
        body:JSON.stringify(novaMensagem) // Converte o objeto para JSON
    });

    // 7 - Lê a resposta que o servidor enviou de volta
    const dados = await resposta.text()

    // 8 - Mosta a reposta para o usuário
    alert(dados)
    //console.log(dados)

    // 9 - Limpa os campos do form após o envio
    form.reset();

} catch(erro){
    // 10 - Se algo deu errado, retorna mensagem de erro
    console.log("Erro: ", erro);
}

})