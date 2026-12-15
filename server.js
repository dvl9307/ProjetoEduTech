// 1 - Importa o Express - ele CRIA e GERENCIA o nosso SERVIDOR
const express = require("express");

// 2 - Importa o CORS - permite que o navegador "converse com o servidor"
const cors = require("cors");

// 3 - Importa a conexão com o banco de dados
const db = require("./db.js");

// 4 - Importa o session que permite gerenciar sessões de usuário
const session = require("express-session");

// 5 - Importa o bcrypt para criptografar e comparar/descriptografar senhas
const bcrypt = require("bcryptjs");

// 6 - Cria o SERVIDOR (como ligar um PC)
const app = express();

// 7 - Cria uma lista de instâncias de conexões com FRONT-END
const listOrigins = [
    "http://localhost:5500", // Ambiente local LiveServer
    "http://127.0.0.1:5500", // Ambiente local LiveServer
    "http://localhost:5501", // Ambiente local LiveServer
    "https://davipereiravalverdefilho.github.io" // Domínio do FRONT-END em produção (sem barra no final)
];

// 8 - Ativa o CORS - libera a comunicação entre front-end e back-end
app.use(cors({
    origin: listOrigins, // Só aceita requisições dessas origens
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"] // Cabeçalhos aceitos
}));

// 9 - Ativa o leitor de JSON
// permite entender os dados recebidos; sem isso, o servidor não consegue ler o que o form envia
app.use(express.json());

// 10 - Configuração de Sessão (do navegador)
const sessionConfig = {
    secret: process.env.SESSION_SECRET || "segredo-dev-edutech", // Chave secreta que protege sua sessão
    resave: false, // Não salva a sessão se não houver alterações
    name: "edutech.sid", // Nome personalizado do cookie de sessão
    saveUninitialized: false, // Não cria sessão para usuários não logados
    cookie: {
        httpOnly: true, // Bloqueia o acesso via JavaScript
        maxAge: 1000 * 60 * 60 // Sessão expira em 1 hora (60 min * 60 seg * 1000 ms)
    }
};

// 11 - Configura a sessão do Servidor
app.use(session(sessionConfig));

// Rota POST "/contato" - salva a mensagem na tabela tb_contatos do MySQL
app.post("/contato", async (req, res) => {
    try {
        let { nome, email, mensagem } = req.body;

        nome = typeof nome === "string" ? nome.trim() : "";
        email = typeof email === "string" ? email.trim().toLowerCase() : "";
        mensagem = typeof mensagem === "string" ? mensagem.trim() : "";

        if (!nome || !email || !mensagem) {
            return res.status(400).json({ erro: "Preencha todos os campos." });
        }

        await db.execute(
            "INSERT INTO tb_contatos (nome, email, mensagem) VALUES (?, ?, ?)",
            [nome, email, mensagem]
        );

        res.status(201).json({ mensagem: "Mensagem enviada com sucesso!" });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao salvar mensagem no banco de dados." });
    }
});

// Rota POST "/cadastro"
app.post("/cadastro", async (req, res) => {
    try {
        let { nome, email, senha } = req.body;

        nome = typeof nome === "string" ? nome.trim() : "";
        email = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (!nome || !email || !senha) {
            return res.status(400).json({ erro: "Preencha todos os campos" });
        }

        const [rows] = await db.execute(
            "SELECT id FROM tb_usuarios WHERE email = ?",
            [email]
        );

        if (rows.length > 0) {
            return res.status(409).json({ erro: "Email já cadastrado" });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        await db.execute(
            "INSERT INTO tb_usuarios (nome, email, senha) VALUES (?, ?, ?)",
            [nome, email, senhaHash]
        );

        res.status(201).json({ mensagem: "Usuário cadastrado com sucesso!" });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao cadastrar usuário!" });
    }
});

// Rota POST "/login"
app.post("/login", async (req, res) => {
    try {
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const senha = req.body.senha;

        if (!email || !senha) {
            return res.status(400).json({ mensagem: "Preencha todos os campos" });
        }

        const [rows] = await db.execute(
            "SELECT id, nome, email, senha FROM tb_usuarios WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({ erro: "Usuário não encontrado" });
        }

        const usuario = rows[0];
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (!senhaCorreta) {
            return res.status(401).json({ erro: "Senha inválida!" });
        }

        req.session.usuario = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email
        };
        app.post("/logout", (req,res) => {
    req.session.destroy((erro) => {
        if(erro){
            return res.status(500).json({erro: "Erro ao encerrar sessão!"});
        }
        res.clearCookie("edutech.sid");
        res.json({mensagem: "Logout realizado"});
    });
});

        res.status(200).json({ mensagem: "Login realizado com sucesso!" });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro ao fazer login" });
    }
});
// Verifica se existe uma sessão ativa
app.get("/me", (req,res) => {
    if(!req.session.usuario){
        return res.status(401).json({logado: false});
    }
    res.json({
        logado: true,
        usuario: req.session.usuario
    });
});
app.post("/logout", (req,res) => {
    req.session.destroy((erro) => {
        if(erro){
            return res.status(500).json({erro: "Erro ao encerrar sessão!"});
        }
        res.clearCookie("edutech.sid");
        res.json({mensagem: "Logout realizado"});
    });
});
// Inicia o servidor na porta 3000
app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});