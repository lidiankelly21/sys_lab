const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/save', (req, res) => {
    if (Array.isArray(req.body)) {
        const reservas = req.body;
        const values = reservas.map(r => [r.data_inicio, r.data_fim, r.motivo, r.fk_id_usuario, fk_id_lab, r.fk_id_status]);
        const query = 'INSERT INTO reserva (data_inicio, data_fim, motivo, fk_id_usuario, fk_id_lab, fk_id_status) VALUES ?';

        db.query(query, [values], (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Erro ao cadastrar multiplos registros' });
            }
            res.status(201).json({
                message: `${result.affectedRows} horarios cadastrados com sucesso`
            });
        });
    }

    const { data_inicio, data_fim, motivo, fk_id_usuario, fk_id_lab, fk_id_status } = req.body;
    const query = 'INSERT INTO reserva (data_inicio, data_fim, motivo, fk_id_usuario, fk_id_lab, fk_id_status) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(query, [data_inicio, data_fim, motivo, fk_id_usuario, fk_id_lab, fk_id_status], (err, result) => {
        if (err) return res.status(500).json({ message: 'Erro ao cadastrar reserva' });
        res.status(201).json({ message: 'Reserva cadastrada com sucesso', userId: result.insertId });
    });
});

router.get('/findAll', (req, res) => {
    const query = 'SELECT * FROM reserva';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar reservas' });
        res.status(200).json(results);
    });
});

router.get('/findById/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM reserva WHERE id_reserva = ?';
    db.query(query, [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Erro ao buscar reserva' });
        if (results.length === 0) return res.status(404).json({ message: 'Reserva não encontrada' });
        res.status(200).json(result[0]);
    });
});

router.delete('/deleteById/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM reserva WHERE id_reserva = ?';
    db.query(query, [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Erro ao deletar reserva' });
        res.status(200).json({ message: 'Reserva deletada com sucesso' });
    });
});

router.put('/updateById/:id', (req, res) => {
    const { id } = req.params;
    const { data_inicio, data_fim, motivo, fk_id_usuario, fk_id_lab, fk_id_status } = req.body;
    const query = 'UPDATE reserva SET data_inicio = ?, data_fim = ?, motivo = ?, fk_id_usuario = ?, fk_id_lab = ?, fk_id_status = ? WHERE id_reserva = ?';
    db.query(query, [data_inicio, data_fim, motivo, fk_id_usuario, fk_id_lab, fk_id_status], (err, result) => {
        if (err) return res.status(500).json({ error: 'Erro ao atualizar reserva' });
        res.status(200).json({ message: 'Reserva atualizada com sucesso' });
    });
});

router.patch('/updatePartial/:id', (req, res) => {
    const {id} = req.params;
    const fields = [];
    const values = [];
    for (const key in req.body) {
        fields.push(`${key} = ?`);
        values.push(req.body[key]);
    };

    const query = `UPDATE reserva SET ${fields.join(', ')} WHERE id_reserva = ?`;
    values.push(id);
    db.query(query, values, (err, result) => {
        if (err) return res.status(500).json({error: 'Erro ao atualizar reserva'});
        res.status(200).json({message: 'Reserva atualizada com sucesso'});
    });
});

module.exports = router;