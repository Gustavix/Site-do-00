const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('.'));

// Inicializa banco de dados SQLite
const db = new sqlite3.Database('./contacts.db', (err) => {
    if (err) {
        console.error('❌ Erro ao conectar com o banco de dados:', err.message);
    } else {
        console.log('✅ Conectado ao banco de dados SQLite');
        initDatabase();
    }
});

// Cria tabela de contatos se não existir
function initDatabase() {
    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS contacts (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT DEFAULT 'new',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    db.run(createTableQuery, (err) => {
        if (err) {
            console.error('❌ Erro ao criar tabela:', err.message);
        } else {
            console.log('✅ Tabela de contatos criada/verificada');
        }
    });
}

// Rotas da API

// Salvar novo contato
app.post('/api/contacts', (req, res) => {
    const { name, email, message } = req.body;
    
    // Validação básica
    if (!name || !email || !message) {
        return res.status(400).json({ 
            success: false, 
            error: 'Nome, email e mensagem são obrigatórios' 
        });
    }
    
    // Validação de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ 
            success: false, 
            error: 'Email inválido' 
        });
    }
    
    const id = uuidv4();
    const insertQuery = `
        INSERT INTO contacts (id, name, email, message, status)
        VALUES (?, ?, ?, ?, 'new')
    `;
    
    db.run(insertQuery, [id, name, email, message], function(err) {
        if (err) {
            console.error('❌ Erro ao salvar contato:', err.message);
            return res.status(500).json({ 
                success: false, 
                error: 'Erro interno do servidor' 
            });
        }
        
        console.log('✅ Contato salvo:', { id, name, email });
        res.json({ 
            success: true, 
            message: 'Contato salvo com sucesso',
            contact: { id, name, email, message, status: 'new' }
        });
    });
});

// Listar todos os contatos
app.get('/api/contacts', (req, res) => {
    const query = 'SELECT * FROM contacts ORDER BY created_at DESC';
    
    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('❌ Erro ao buscar contatos:', err.message);
            return res.status(500).json({ 
                success: false, 
                error: 'Erro interno do servidor' 
            });
        }
        
        res.json({ 
            success: true, 
            contacts: rows 
        });
    });
});

// Buscar contato por ID
app.get('/api/contacts/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM contacts WHERE id = ?';
    
    db.get(query, [id], (err, row) => {
        if (err) {
            console.error('❌ Erro ao buscar contato:', err.message);
            return res.status(500).json({ 
                success: false, 
                error: 'Erro interno do servidor' 
            });
        }
        
        if (!row) {
            return res.status(404).json({ 
                success: false, 
                error: 'Contato não encontrado' 
            });
        }
        
        res.json({ 
            success: true, 
            contact: row 
        });
    });
});

// Atualizar status do contato
app.put('/api/contacts/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['new', 'contacted', 'archived'].includes(status)) {
        return res.status(400).json({ 
            success: false, 
            error: 'Status inválido. Use: new, contacted ou archived' 
        });
    }
    
    const query = 'UPDATE contacts SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    
    db.run(query, [status, id], function(err) {
        if (err) {
            console.error('❌ Erro ao atualizar contato:', err.message);
            return res.status(500).json({ 
                success: false, 
                error: 'Erro interno do servidor' 
            });
        }
        
        if (this.changes === 0) {
            return res.status(404).json({ 
                success: false, 
                error: 'Contato não encontrado' 
            });
        }
        
        console.log('✅ Status do contato atualizado:', { id, status });
        res.json({ 
            success: true, 
            message: 'Status atualizado com sucesso' 
        });
    });
});

// Deletar contato
app.delete('/api/contacts/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM contacts WHERE id = ?';
    
    db.run(query, [id], function(err) {
        if (err) {
            console.error('❌ Erro ao deletar contato:', err.message);
            return res.status(500).json({ 
                success: false, 
                error: 'Erro interno do servidor' 
            });
        }
        
        if (this.changes === 0) {
            return res.status(404).json({ 
                success: false, 
                error: 'Contato não encontrado' 
            });
        }
        
        console.log('✅ Contato deletado:', { id });
        res.json({ 
            success: true, 
            message: 'Contato deletado com sucesso' 
        });
    });
});

// Estatísticas dos contatos
app.get('/api/contacts/stats', (req, res) => {
    const query = `
        SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) as new,
            SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) as contacted,
            SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) as archived
        FROM contacts
    `;
    
    db.get(query, [], (err, row) => {
        if (err) {
            console.error('❌ Erro ao buscar estatísticas:', err.message);
            return res.status(500).json({ 
                success: false, 
                error: 'Erro interno do servidor' 
            });
        }
        
        res.json({ 
            success: true, 
            stats: row 
        });
    });
});

// Rota principal - serve o site
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Inicia o servidor
app.listen(PORT, () => {
    console.log(`
🚀 Servidor Node.js iniciado!
🌐 URL: http://localhost:${PORT}
📊 API Endpoints:
   POST /api/contacts - Salvar contato
   GET  /api/contacts - Listar contatos
   GET  /api/contacts/:id - Buscar contato
   PUT  /api/contacts/:id/status - Atualizar status
   DELETE /api/contacts/:id - Deletar contato
   GET  /api/contacts/stats - Estatísticas

💾 Banco de dados: contacts.db
📁 Arquivos estáticos servidos da pasta atual
    `);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Encerrando servidor...');
    db.close((err) => {
        if (err) {
            console.error('❌ Erro ao fechar banco de dados:', err.message);
        } else {
            console.log('✅ Banco de dados fechado');
        }
        process.exit(0);
    });
});
