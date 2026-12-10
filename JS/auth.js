const formCadastro = document.getElementById("formCadastro");
const mensagem = document.getElementById("mensagemCadastro");

// Cria uma variável para receber a URL da Requisição API
const API_URL = "http://localhost:3000";
// use localhost para desenvolvimento local
// use o link do Render para produção / quando publicar o site

if(formCadastro){
    formCadastro.addEventListener("submit", function(evento){
        evento.preventDefault() // evita que o form atualize a pagina

        const nome = document.getElementById("nomeCadastro").value;
        const email = document.getElementById("emailCadastro").value;
        const senha = document.getElementById("senhaCadastro").value;
        const confirmarSenha = document.getElementById("confirmarSenhaCadastro").value;
        const mensagem = document.getElementById("mensagemCadastro")

        // acessar o parágrafo e limpar ele
        mensagem.textContent = ""

        // VALIDAÇÃO - Campo vazio > interrompe
        if(!nome || !email || !senha || !confirmarSenha){
            mensagem.textContent = "Preencha todos os campos"
            return
        }
        // VALIDAÇÃO - Senhas diferentes > interrompe
        if(senha !== confirmarSenha){
            mensagem.textContent = "As senhas não são iguais"
            return
        }
   

    try{
        //Enviar os dados para o servidor
        const resposta = fetch(`${API_URL}/cadastro`, {
            method: "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify({nome,email,senha})
        });

        // Lê a resposta como objeto JS
        const dados = resposta.json();

        //Exibe mensagem de sucesso JS
        mensagem.textContent = dados.mensagem || dados.erro
        
        // 200 - 299 = sucesso > limpa o form
        if(resposta.ok){
            formCadastro.reset()
        }

    } catch(erro){
        mensagem.textContent = erro
    }
}


const formLogin = document.getElementById("formLogin")

if(formLogin){
    // Escuta o envio do form
    formLogin.addEventListener("submit", async function(event){
        event.preventDefault(); // Cancela o recarregamento

        // Lê o que o usuário digitou
         const nome = document.getElementById("nomeLogin").value;
         const email = document.getElementById("emailLogin").value;
         const senha = document.getElementById("senhaLogin").value;
         const confirmarSenha = document.getElementById("confirmarSenhaLogin").value;
         const mensagem = document.getElementById("mensagemLogin");
         mensagem.textContent = ""; // Apaga mensagem no paragrafo

         // VALIDAÇÃO DE CAMPOS OBRIGATÓRIOS
         if(!email || !senha){
            mensagem.textContent = "Preencha e-mail e senha"
            return
         }

         try{
            // Envia os dados para o servidor via POST
            const resposta = await fetch(`${API_URL}/login`,{
                method: "POST",
                headers: {"Content-Type":"application/json"},
                credentials: "include",     
                    // Necessário para os cookie da sessão funcionar
                body: JSON.stringify({email,senha})
            });

            // Lê a resposta do servidor como objeto JS
            const dados = await resposta.json();

            // Exibe a mensagem de sucesso ou erro retornada pela API
            mensagem.textContent = dados.mensagem || dados.erro

            // Login OK -> redireciona para pagina de cursos
            if(resposta.ok){
                window.location.href("../PAGES/cursos.html")
            }
         } catch(erro){
            console.log(erro); //aparece no terminal para o dev
            mensagem.textContent="Erro ao conectar com o servidor!"
                //aparece no parágrafo para o usuário
         }
    })

