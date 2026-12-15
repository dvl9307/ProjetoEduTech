const API_CONTATO_URL = "http://localhost:3000";

const formContato = document.getElementById("formContato");

if (formContato) {
    formContato.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        const nome = document.getElementById("nomeContato").value.trim();
        const email = document.getElementById("emailContato").value.trim().toLowerCase();
        const mensagem = document.getElementById("mensagemContato").value.trim();
        const feedback = document.getElementById("mensagemFeedback");
        const botaoSubmit = formContato.querySelector('button[type="submit"]');

        function mostrarFeedback(texto, tipo = "erro") {
            if (!feedback) return;
            feedback.textContent = texto;
            feedback.dataset.tipo = tipo;
        }

        mostrarFeedback("");

        if (!nome || !email || !mensagem) {
            mostrarFeedback("Preencha todos os campos.", "erro");
            return;
        }

        if (mensagem.length < 50) {
            mostrarFeedback("A mensagem deve ter pelo menos 50 caracteres.", "erro");
            return;
        }

        try {
            if (botaoSubmit) botaoSubmit.disabled = true;

            const resposta = await fetch(`${API_CONTATO_URL}/contato`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ nome, email, mensagem })
            });

            const contentType = resposta.headers.get("content-type") || "";
            const dados = contentType.includes("application/json")
                ? await resposta.json()
                : null;

            if (!resposta.ok) {
                mostrarFeedback(
                    (dados && (dados.erro || dados.mensagem)) || "Erro ao enviar mensagem.",
                    "erro"
                );
                return;
            }

            mostrarFeedback(
                (dados && dados.mensagem) || "Mensagem enviada com sucesso!",
                "sucesso"
            );
            formContato.reset();
        } catch (erro) {
            console.error("Erro ao enviar contato:", erro);
            mostrarFeedback("Erro ao conectar com o servidor.", "erro");
        } finally {
            if (botaoSubmit) botaoSubmit.disabled = false;
        }
    });
}