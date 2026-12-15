// Troque pela URL real do seu back-end quando publicar
const API_URL = "http://localhost:3000";

const formCadastro = document.getElementById("formCadastro");
const formLogin = document.getElementById("formLogin");

function exibirMensagem(elemento, texto, tipo = "erro") {
    if (!elemento) return;
    elemento.textContent = texto;
    elemento.dataset.tipo = tipo; // ex.: use [data-tipo="sucesso"] e [data-tipo="erro"] no CSS
}

async function lerRespostaJson(resposta) {
    const contentType = resposta.headers.get("content-type") || "";
    return contentType.includes("application/json") ? await resposta.json() : null;
}

if (formCadastro) {
    formCadastro.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const mensagem = document.getElementById("mensagemCadastro");
        const botaoSubmit = formCadastro.querySelector('button[type="submit"]');

        const nome = document.getElementById("nomeCadastro").value.trim();
        const email = document.getElementById("emailCadastro").value.trim().toLowerCase();
        const senha = document.getElementById("senhaCadastro").value;
        const confirmarSenha = document.getElementById("confirmarSenhaCadastro").value;

        exibirMensagem(mensagem, "");

        if (!nome || !email || !senha || !confirmarSenha) {
            exibirMensagem(mensagem, "Preencha todos os campos.", "erro");
            return;
        }

        if (senha.length < 6) {
            exibirMensagem(mensagem, "A senha deve ter pelo menos 6 caracteres.", "erro");
            return;
        }

        if (senha !== confirmarSenha) {
            exibirMensagem(mensagem, "As senhas não são iguais.", "erro");
            return;
        }

        try {
            if (botaoSubmit) botaoSubmit.disabled = true;

            const resposta = await fetch(`${API_URL}/cadastro`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ nome, email, senha })
            });

            const dados = await lerRespostaJson(resposta);

            if (!resposta.ok) {
                exibirMensagem(
                    mensagem,
                    (dados && (dados.erro || dados.mensagem)) ||
                    `Erro no cadastro (status ${resposta.status}).`,
                    "erro"
                );
                return;
            }

            exibirMensagem(
                mensagem,
                (dados && dados.mensagem) || "Cadastro realizado com sucesso!",
                "sucesso"
            );
            formCadastro.reset();
        } catch (erro) {
            exibirMensagem(mensagem, "Erro ao conectar com o servidor!", "erro");
            console.error("Erro no fetch de cadastro:", erro);
        } finally {
            if (botaoSubmit) botaoSubmit.disabled = false;
        }
    });
}

if (formLogin) {
    formLogin.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const mensagem = document.getElementById("mensagemLogin");
        const botaoSubmit = formLogin.querySelector('button[type="submit"]');

        const email = document.getElementById("emailLogin").value.trim().toLowerCase();
        const senha = document.getElementById("senhaLogin").value;

        exibirMensagem(mensagem, "");

        if (!email || !senha) {
            exibirMensagem(mensagem, "Preencha e-mail e senha.", "erro");
            return;
        }

        try {
            if (botaoSubmit) botaoSubmit.disabled = true;

            const resposta = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email, senha })
            });

            const dados = await lerRespostaJson(resposta);

            if (!resposta.ok) {
                exibirMensagem(
                    mensagem,
                    (dados && (dados.erro || dados.mensagem)) ||
                    `Erro no login (status ${resposta.status}).`,
                    "erro"
                );
                return;
            }

            exibirMensagem(
                mensagem,
                (dados && dados.mensagem) || "Login realizado com sucesso!",
                "sucesso"
            );

            // Redireciona após mostrar a mensagem (ajuste "index.html" se quiser outra página)
            setTimeout(() => {
    window.location.href = "../index.html";
}, 800);
        } catch (erro) {
            exibirMensagem(mensagem, "Erro ao conectar com o servidor!", "erro");
            console.error("Erro no fetch de login:", erro);
        } finally {
            if (botaoSubmit) botaoSubmit.disabled = false;
        }
    });
}