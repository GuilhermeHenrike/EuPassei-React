import { useState } from 'react'
import { fazerRegistro } from '../../api'
import { Box, TextField, Button, Typography, Container, Paper } from '@mui/material';
import './Registro.css';

function Registro({ onRegisterSucesso }) {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [mensagem, setMensagem] = useState('')

    const LidarCadastro = async (e) => {
        // impede a pagina de recarregar ao enviar o formulario
        e.preventDefault()

        const dadosUsuario = {
            username: username,
            password: password
        }

        try {
            const resposta = await fazerRegistro(dadosUsuario)

            setMensagem(`Sucesso: ${resposta.data}`)
            setUsername('')
            setPassword('')

            // 2 segundos pra mudar a tela
            setTimeout(() => {
                onRegisterSucesso()
            }, 2000)
        } catch (erro) {
            const mensagemErro = erro.response?.data || 'não foi possivel conectar na API'
            setMensagem(`Erro: ${mensagemErro}`)
        }
    }

    return (
        <div className="registro">
            <Container maxWidth="xs">
                <Paper sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography component="h1" variant="h5">Registrar</Typography>

                    <Box component="form" onSubmit={LidarCadastro} sx={{ mt: 1, width: '100%' }}>
                        <TextField margin="normal" required fullWidth label="Usuário" value={username} placeholder="Digite seu nome" onChange={(e) => setUsername(e.target.value)}/>
                        <TextField margin="normal" required fullWidth label="Senha" type="password" value={password} placeholder="Digite sua senha" onChange={(e) => setPassword(e.target.value)}/>

                        <Button type="submit" fullWidth variant="contained">Cadastrar</Button>
                    </Box>

                    {mensagem && (
                        <p className={mensagem.startsWith('Erro') ? 'mensagem erro' : 'mensagem'}>{mensagem}</p>
                    )}
                </Paper>
            </Container>
        </div>
    )
}

export default Registro
