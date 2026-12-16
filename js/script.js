// ==============================
// FUNÇÕES AUXILIARES
// ==============================

function formatarMoeda(valor) {
    const numero = Number(valor);

    return numero.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(data) {
    if (!data) {
        return "";
    }

    const partes = data.split("-");

    if (partes.length !== 3) {
        return data;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


// ==============================
// CARREGAR TRANSAÇÕES
// ==============================

let transacoes =
    JSON.parse(localStorage.getItem("transacoes")) || [];


// ==============================
// IDENTIFICAR EDIÇÃO
// ==============================

const parametros =
    new URLSearchParams(window.location.search);

const indiceEdicao =
    parametros.get("editar");


// ==============================
// FORMULÁRIO
// ==============================

const formTransacao =
    document.getElementById("form-transacao");


// ==============================
// PREENCHER FORMULÁRIO AO EDITAR
// ==============================

if (
    formTransacao &&
    indiceEdicao !== null
) {

    const transacao =
        transacoes[indiceEdicao];

    if (transacao) {

        document.getElementById("descricao").value =
            transacao.descricao;

        document.getElementById("valor").value =
            transacao.valor;

        document.getElementById("tipo").value =
            transacao.tipo;

        document.getElementById("categoria").value =
            transacao.categoria;

        document.getElementById("data").value =
            transacao.data;
    }
}


// ==============================
// CADASTRAR / EDITAR TRANSAÇÃO
// ==============================

if (formTransacao) {

    formTransacao.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            const descricao =
                document
                    .getElementById("descricao")
                    .value
                    .trim();

            const valor =
                Number(
                    document
                        .getElementById("valor")
                        .value
                );

            const tipo =
                document
                    .getElementById("tipo")
                    .value;

            const categoria =
                document
                    .getElementById("categoria")
                    .value;

            const data =
                document
                    .getElementById("data")
                    .value;


            // ==============================
            // VALIDAÇÃO
            // ==============================

            if (
                descricao === "" ||
                valor <= 0 ||
                tipo === "" ||
                categoria === "" ||
                data === ""
            ) {

                alert(
                    "Preencha todos os campos corretamente."
                );

                return;
            }


            // ==============================
            // CRIAR OBJETO
            // ==============================

            const novaTransacao = {
                descricao: descricao,
                valor: valor,
                tipo: tipo,
                categoria: categoria,
                data: data
            };


            // ==============================
            // EDITAR OU CADASTRAR
            // ==============================

            if (indiceEdicao !== null) {

                transacoes[indiceEdicao] =
                    novaTransacao;

            } else {

                transacoes.push(
                    novaTransacao
                );
            }


            // ==============================
            // SALVAR NO LOCALSTORAGE
            // ==============================

            localStorage.setItem(
                "transacoes",
                JSON.stringify(transacoes)
            );


            // ==============================
            // MENSAGEM
            // ==============================

            if (indiceEdicao !== null) {

                alert(
                    "Transação atualizada com sucesso!"
                );

            } else {

                alert(
                    "Transação cadastrada com sucesso!"
                );
            }


            // ==============================
            // REDIRECIONAR
            // ==============================

            window.location.href =
                "dashboard.html";
        }
    );
}


// ==============================
// ELEMENTOS DO DASHBOARD
// ==============================

const listaTransacoes =
    document.getElementById(
        "lista-transacoes"
    );

const filtroDescricao =
    document.getElementById(
        "filtro-descricao"
    );

const filtroTipo =
    document.getElementById(
        "filtro-tipo"
    );

const filtroCategoria =
    document.getElementById(
        "filtro-categoria"
    );

const filtroMes =
    document.getElementById(
        "filtro-mes"
    );

const botaoLimparFiltros =
    document.getElementById(
        "limpar-filtros"
    );

const saldoElement =
    document.getElementById("saldo");

const receitasElement =
    document.getElementById("receitas");

const despesasElement =
    document.getElementById("despesas");


// ==============================
// EXIBIR TRANSAÇÕES
// ==============================

function exibirTransacoes(lista) {

    if (!listaTransacoes) {
        return;
    }

    listaTransacoes.innerHTML = "";


    lista.forEach(function(transacao) {

        const indiceOriginal =
            transacoes.indexOf(transacao);

        const linha =
            document.createElement("tr");


        linha.innerHTML = `
            <td>
                ${transacao.descricao}
            </td>

            <td>
                ${transacao.categoria}
            </td>

            <td>
                ${formatarData(
                    transacao.data
                )}
            </td>

            <td>
                ${formatarMoeda(
                    transacao.valor
                )}
            </td>

            <td>

                <a
                    class="btn-editar"
                    href="nova-transacao.html?editar=${indiceOriginal}"
                >
                    Editar
                </a>

                <button
                    class="btn-excluir"
                    onclick="excluirTransacao(${indiceOriginal})"
                >
                    Excluir
                </button>

            </td>
        `;


        listaTransacoes.appendChild(
            linha
        );
    });
}


// ==============================
// EXCLUIR TRANSAÇÃO
// ==============================

function excluirTransacao(indice) {

    const confirmar =
        confirm(
            "Deseja realmente excluir esta transação?"
        );

    if (!confirmar) {
        return;
    }


    transacoes.splice(
        indice,
        1
    );


    localStorage.setItem(
        "transacoes",
        JSON.stringify(transacoes)
    );


    location.reload();
}


// ==============================
// OBTER TRANSAÇÕES DO MÊS
// ==============================

function obterTransacoesDoMes() {

    if (
        !filtroMes ||
        filtroMes.value === ""
    ) {

        return transacoes;
    }

    const mesSelecionado =
        filtroMes.value;


    return transacoes.filter(
        function(transacao) {

            return transacao.data
                .startsWith(
                    mesSelecionado
                );
        }
    );
}


// ==============================
// ATUALIZAR RESUMO FINANCEIRO
// ==============================

function atualizarResumo(lista) {

    if (
        !saldoElement ||
        !receitasElement ||
        !despesasElement
    ) {
        return;
    }

    let totalReceitas = 0;
    let totalDespesas = 0;


    lista.forEach(
        function(transacao) {

            const valor =
                Number(
                    transacao.valor
                );


            if (
                transacao.tipo ===
                "receita"
            ) {

                totalReceitas +=
                    valor;
            }


            if (
                transacao.tipo ===
                "despesa"
            ) {

                totalDespesas +=
                    valor;
            }
        }
    );


    const saldoAtual =
        totalReceitas -
        totalDespesas;


    saldoElement.textContent =
        formatarMoeda(
            saldoAtual
        );


    receitasElement.textContent =
        formatarMoeda(
            totalReceitas
        );


    despesasElement.textContent =
        formatarMoeda(
            totalDespesas
        );
}


// ==============================
// GRÁFICO
// ==============================

let graficoDespesasChart = null;


function atualizarGrafico(lista) {

    const graficoDespesas =
        document.getElementById(
            "grafico-despesas"
        );

    if (!graficoDespesas) {
        return;
    }

    const despesasPorCategoria = {};


    lista.forEach(
        function(transacao) {

            if (
                transacao.tipo ===
                "despesa"
            ) {

                const categoria =
                    transacao.categoria;

                const valor =
                    Number(
                        transacao.valor
                    );


                if (
                    despesasPorCategoria[
                        categoria
                    ]
                ) {

                    despesasPorCategoria[
                        categoria
                    ] += valor;

                } else {

                    despesasPorCategoria[
                        categoria
                    ] = valor;
                }
            }
        }
    );


    const categorias =
        Object.keys(
            despesasPorCategoria
        );


    const valores =
        Object.values(
            despesasPorCategoria
        );


    if (graficoDespesasChart) {

        graficoDespesasChart.destroy();
    }


    graficoDespesasChart =
        new Chart(
            graficoDespesas,
            {
                type: "doughnut",

                data: {
                    labels: categorias,

                    datasets: [
                        {
                            label:
                                "Despesas",

                            data:
                                valores
                        }
                    ]
                },

                options: {
                    responsive: true,

                    maintainAspectRatio:
                        false
                }
            }
        );
}


// ==============================
// FILTRAR TRANSAÇÕES
// ==============================

function aplicarFiltros() {

    const descricao =
        filtroDescricao
            .value
            .toLowerCase()
            .trim();

    const tipo =
        filtroTipo.value;

    const categoria =
        filtroCategoria.value;

    const mes =
        filtroMes.value;


    const resultado =
        transacoes.filter(
            function(transacao) {

                const correspondeDescricao =
                    transacao.descricao
                        .toLowerCase()
                        .includes(
                            descricao
                        );


                const correspondeTipo =
                    tipo === "" ||
                    transacao.tipo ===
                        tipo;


                const correspondeCategoria =
                    categoria === "" ||
                    transacao.categoria ===
                        categoria;


                const correspondeMes =
                    mes === "" ||
                    transacao.data
                        .startsWith(
                            mes
                        );


                return (
                    correspondeDescricao &&
                    correspondeTipo &&
                    correspondeCategoria &&
                    correspondeMes
                );
            }
        );


    exibirTransacoes(
        resultado
    );


    const transacoesDoMes =
        obterTransacoesDoMes();


    atualizarResumo(
        transacoesDoMes
    );


    atualizarGrafico(
        transacoesDoMes
    );
}


// ==============================
// EVENTOS DOS FILTROS
// ==============================

if (
    filtroDescricao &&
    filtroTipo &&
    filtroCategoria &&
    filtroMes
) {

    filtroDescricao.addEventListener(
        "input",
        aplicarFiltros
    );


    filtroTipo.addEventListener(
        "change",
        aplicarFiltros
    );


    filtroCategoria.addEventListener(
        "change",
        aplicarFiltros
    );


    filtroMes.addEventListener(
        "change",
        aplicarFiltros
    );
}


// ==============================
// LIMPAR FILTROS
// ==============================

if (
    botaoLimparFiltros &&
    filtroDescricao &&
    filtroTipo &&
    filtroCategoria &&
    filtroMes
) {

    botaoLimparFiltros.addEventListener(
        "click",
        function() {

            filtroDescricao.value = "";

            filtroTipo.value = "";

            filtroCategoria.value = "";

            filtroMes.value = "";


            exibirTransacoes(
                transacoes
            );


            atualizarResumo(
                transacoes
            );


            atualizarGrafico(
                transacoes
            );
        }
    );
}


// ==============================
// CARREGAMENTO INICIAL DO DASHBOARD
// ==============================

if (listaTransacoes) {

    exibirTransacoes(
        transacoes
    );


    atualizarResumo(
        transacoes
    );


    atualizarGrafico(
        transacoes
    );
}