import { useState, useEffect } from 'react';
import { listarTodasCaixas } from '../../api';
import ApagarProvasModal from '../../modal/provasModal/apagarProvasModal';
import ApagarCaixaProvasModal from '../../modal/caixaProvasModal/apagarCaixaProvasModal';
import CriarCaixaProvasModal from '../../modal/caixaProvasModal/criarCaixaProvasModal';
import EditarCaixaProvasModal from '../../modal/caixaProvasModal/editarCaixaProvasModal';
import CriarProvasModal from '../../modal/provasModal/criarProvasModal';
import EditarProvasModal from '../../modal/provasModal/editarProvasModal';
import FazerLogoutModal from '../../modal/logoutModal/fazerLogoutModal';
import { Button, Box, Typography, Card, CardContent, Divider, Chip, Container } from '@mui/material';
import './Home.css';

// recebe onLogout do app.jpx como props
function Home({ onLogout }) {
    const [caixas, setCaixas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    // Estados dos Modais
    const [modalProvaAberto, setModalProvaAberto] = useState(false);
    const [modalCaixaApagarAberto, setModalCaixaApagarAberto] = useState(false);
    const [modalCaixaCriarAberto, setModalCaixaCriarAberto] = useState(false);
    const [modalCaixaEditarAberto, setModalCaixaEditarAberto] = useState(false);
    const [modalProvaCriarAberto, setModalProvaCriarAberto] = useState(false);
    const [modalProvaEditarAberto, setModalProvaEditarAberto] = useState(false);
    const [modalLogoutAberto, setModalLogoutAberto] = useState(false);

    // Estados de IDs
    const [caixaEditando, setCaixaEditando] = useState(null);
    const [caixaAlvoId, setCaixaAlvoId] = useState(null);
    const [provaSelecionadaId, setProvaSelecionadaId] = useState(null);
    const [caixaDaProvaSelecionadaId, setCaixaDaProvaSelecionadaId] = useState(null);
    const [tipoNovaProva, setTipoNovaProva] = useState('NORMAL');
    const [tipoProvaEditar, setTipoProvaEditar] = useState('NORMAL');

    // pra saber qual prova foi selecionada, pro useEffect
    const [provaParaEditar, setProvaParaEditar] = useState(null);

    const carregarDados = async () => {
        try {
            setCarregando(true);
            const resposta = await listarTodasCaixas();
            setCaixas(Array.isArray(resposta.data) ? resposta.data : []);
            setErro('');
        } catch (err) {
            setErro('Não foi possível carregar as caixas do servidor.');
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => { carregarDados(); }, []);

    const fecharQualquerModal = () => {
        setModalProvaAberto(false);
        setModalProvaCriarAberto(false);
        setModalCaixaCriarAberto(false);
        setModalCaixaEditarAberto(false);
        setModalCaixaApagarAberto(false);
        setModalProvaEditarAberto(false);
        setModalLogoutAberto(false);
        carregarDados();
    };

    if (carregando) return <div className="home"><Typography className="mensagem">Carregando caixas e provas...</Typography></div>;
    if (erro) return <div className="home"><Typography className="mensagem erro">{erro}</Typography></div>;

    return (
        <div className="home">
            <Container maxWidth="md" sx={{ py: 4 }}>
                <Box component="header" className="topo">
                    <Typography variant="h4" component="h1" className="titulo-pagina">Matérias</Typography>
                    <Button variant="contained" onClick={() => setModalCaixaCriarAberto(true)}>Criar Caixa</Button>
                    <Button variant="contained" className="btn-sair" onClick={() => setModalLogoutAberto(true)}>Sair</Button>
                </Box>

                {caixas.length === 0 ? (
                    <Typography>Nenhuma caixa encontrada.</Typography>
                ) : (
                    caixas.map((caixa) => {
                        const provasNormais = (caixa.listaProvas ?? []).filter(p => p.tipo === 'NORMAL');
                        const jaTemProvaFinal = (caixa.listaProvas ?? []).some(p => p.tipo === 'FINAL');
                        const podeAdicionarFinal = caixa.temProvaFinal && caixa.situacao === 'Prova Final' && !jaTemProvaFinal;

                        return (
                            <Card key={caixa.id} className="caixa" data-situacao={caixa.situacao}>
                                <CardContent>
                                    <div className="caixa-cabecalho">
                                        <div>
                                            <Typography variant="h5" component="h2" className="caixa-titulo">Caixa: {caixa.titulo || `ID ${caixa.id}`}</Typography>
                                            <Typography className="situacao">Situação: <strong>{caixa.situacao}</strong></Typography>
                                            <Typography className="progresso">Progresso: {provasNormais.length} de {caixa.quantidade} provas</Typography>
                                            {caixa.pontosNecessarios > 0 && (
                                                <Typography variant="body2" className="aviso">
                                                    Nota necessária para passar na média: <strong>{caixa.pontosNecessarios.toFixed(2)}</strong>. Certifique-se de tirar uma nota maior que a nota mínima para passar na final!
                                                </Typography>
                                            )}
                                        </div>
                                        <div>
                                            <Button size="small" onClick={() => { setCaixaEditando(caixa); setModalCaixaEditarAberto(true); }}>Editar</Button>
                                            <Button size="small" className="btn-perigo" onClick={() => { setCaixaAlvoId(caixa.id); setModalCaixaApagarAberto(true); }}>Excluir</Button>
                                        </div>
                                    </div>

                                    <Divider className="divisor" />

                                    <Typography className="subtitulo">Provas:</Typography>
                                    <div className="acoes">
                                        {provasNormais.length < caixa.quantidade && (
                                            <Button size="small" variant="contained" onClick={() => { setCaixaAlvoId(caixa.id); setTipoNovaProva('NORMAL'); setModalProvaCriarAberto(true); }}>+ Adicionar Prova</Button>
                                        )}
                                        {podeAdicionarFinal && (
                                            <Button size="small" variant="contained" className="btn-final" onClick={() => { setCaixaAlvoId(caixa.id); setTipoNovaProva('FINAL'); setModalProvaCriarAberto(true); }}>+ Adicionar Prova Final</Button>
                                        )}
                                    </div>

                                    <div>
                                        {(caixa.listaProvas || []).map((prova) => (
                                            <div key={prova.id} className="prova">
                                                <Typography variant="body2" component="div">
                                                    {prova.titulo || `Prova ID ${prova.id}`}
                                                    <span className="nota">Nota: {prova.nota}</span>
                                                    {prova.tipo === 'FINAL' && <Chip label="FINAL" size="small" className="chip-final" />}
                                                </Typography>
                                                <div>
                                                    {caixa.temRecuperacao && (
                                                        <Button size="small" onClick={() => { setCaixaDaProvaSelecionadaId(caixa.id); setProvaSelecionadaId(prova.id); setTipoProvaEditar(prova.tipo); setProvaParaEditar(prova); setModalProvaEditarAberto(true); }}>Recuperação</Button>
                                                    )}
                                                    <Button size="small" className="btn-perigo" onClick={() => { setCaixaDaProvaSelecionadaId(caixa.id); setProvaSelecionadaId(prova.id); setModalProvaAberto(true); }}>Excluir</Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })
                )}

                <CriarCaixaProvasModal isOpen={modalCaixaCriarAberto} onClose={fecharQualquerModal} />
                <EditarCaixaProvasModal isOpen={modalCaixaEditarAberto} onClose={fecharQualquerModal} caixaId={caixaEditando?.id} caixa={caixaEditando} />
                <CriarProvasModal isOpen={modalProvaCriarAberto} onClose={fecharQualquerModal} caixaId={caixaAlvoId} tipoProva={tipoNovaProva} />
                <EditarProvasModal isOpen={modalProvaEditarAberto} onClose={fecharQualquerModal} caixaId={caixaDaProvaSelecionadaId} provaId={provaSelecionadaId} tipoProva={tipoProvaEditar} provaAtual={provaParaEditar} />
                <ApagarProvasModal isOpen={modalProvaAberto} onClose={fecharQualquerModal} caixaId={caixaDaProvaSelecionadaId} provaId={provaSelecionadaId} />
                <ApagarCaixaProvasModal isOpen={modalCaixaApagarAberto} onClose={fecharQualquerModal} caixaId={caixaAlvoId} />
                <FazerLogoutModal isOpen={modalLogoutAberto} onClose={fecharQualquerModal} onLogoutSucesso={onLogout} />
            </Container>
        </div>
    );
}

export default Home;