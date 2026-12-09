// 1 - Importa o Express - ele CRIA e GERENCIA o nosso SERVIDOR
const express = require("express");

// 2 - Importa o CORS - permite que o navegador "converse com o servidor"
const cors = require("cors");

// 3 - Importa a conexão com o banco de dados
const db = require("db.js");

// 4 - Importar o session que permite gerenciar sessões de usuário
const session = require("express-session");

// 5 - Importa o bcryptsjs - para criptografar e comparar senhas
const bcrypt = require("bcryptjs");

// 6 - Cria o SERVIDOR  (como ligar um PC)
const app = express();

// 4 - Ativa o CORS  - libera a comunicação 
//      entre front-end e back-end
app.use(cors());

// 5 - Ativa o leitor de JSON 
//   - permite entender os dados recebidos
// sem isso, o servidor não consegue ler o que o form envia
app.use(express.json());

// 6 - Define a rota do tipo POST "/contato"
// Quando o form enviar dados para /contato, 
// essa função executa 
app.post("/contato",(req,res) => {
    // 7 - req-body contém os 
    // dados enviados pelo form (nome,email,mensagem)
    console.log(req.body);   
        // Mostra os dados no terminal pra você ver
    
    // 8 - Envia uma resposta de volta para o navegador
    res.send("Mensagem recebida com sucesso!");
    });
    
app.post("/cadastro",async (req,res) => {
    try{
        //const nome =  req.body.nome
        //const email = req.body.email
        //const senha = req.body.senha

        const {nome,email,senha} = req.body // forma destruturada JS

        if(!nome || !email || !senha){
            return res.status(400).json({erro:"Preencha todos os campos"})
        }

        // Cria um array[rows] e guardo dentro o resultado do select
        const [rows] =  db.execute("SELECT id FROM tb_usuarios WHERE email=?",[email])
        // busca se o e-mail existe no banco e retorna o id
        if(rows.length > 0){
            return res.status(409).json({erro:"E-mail já cadastrado"})
        }

        // Criptografa a senha e guarda dentro da variável
        const senhaHash = await bcrypt.hash(senha,10);
            // gera o hash da senha com custo 10(mais seguro)

        await db.execute("INSERT INTO tb_usuarios(nome,email,senha) VALUES(?,?,?)",
            [nome,email,senhaHash])
            // substitui os ? pelos valores reais vindo do form
        
        res.status(201).json({mensagem: "Cadastro realizado com sucesso"})
            // retorna 201 (criado com sucesso)
    
    } catch(erro){
        // Retorna 500 se o servidor não conseguir cadastrar
        console.error(erro); // aparece no terminal pro dev
        res.status(500).json({erro: "Erro ao cadastrar usuário!"})
    }
})    

aapp.post("/login",async (req,res) => {
    try {
        const email = req.body.email;
        const senha = req.body.senha;

        if(!email || !senha){
            return res.status(400).json({mensagem: "Preencha todos os campos"})
        }

        // Cria uma array[rows] e guardo dentro o resultado do SELECT
        const [rows] = await db.execute("SELECT id,nome,email,senha FROM tb_usuarios WHERE email = ?", [email])
        // Busca se o email existe no banco e retorna id

        // Retorna 401 se não achar usuário com esse email
        if(rows.length ===0){
            return res.status(401).json({erro: "Usuário não encontrado"})
        }

        const usuario = rows[0]; // Pega o primeiro(e único) resultado da consulta SQL

        // Descriptografa a senha e guarda dentro de uma variável
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha)
        // Compara a senha digitada no form com a senhaHash salva no banco (true/false)

        if(!senhaCorreta){
            // senhaHash for diferente da senha digitada = false
            return res.status(401).json({erro: "Senha inválida!"})
            req.session.usuario = {
                // cria a sessão do servidor com os dados do usuário
                id : usuario.id, //ID interno do usuário
                nome : usuario.nome, // nome para exbir da interface
                email : usuario.email // email para
            }
            res.status(200).json({mensagem: "Login realizado com sucesso!"})
            }
        }
     catch(erro){
    console.error(erro); // Aparece no terminal
    res.status(200).json({erro: "Erro ao fazer login"})
    }
    });