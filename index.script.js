// Função auxiliar para exibir feedback visual de erro na tela de forma limpa
function mostrarMensagemErro(texto) {
    const caixa = document.getElementById('caixa-erro');
    const elementoTexto = document.getElementById('texto-erro');
    
    elementoTexto.textContent = texto;
    caixa.classList.remove('hidden');
    
    // Oculta automaticamente após 5 segundos
    setTimeout(() => {
        caixa.classList.add('hidden');
    }, 5000);
}

        // Função de envio com Retry Exponencial em caso de falha temporária de rede
        async function fazerRequisicaoComSeguranca(url, tentativasMaximas = 5) {
            let atraso = 1000; // Começa com 1 segundo
            
            for (let i = 0; i < tentativasMaximas; i++) {
                try {
                    const resposta = await fetch(url);
                    if (resposta.ok) {
                        return await resposta.json();
                    }
                    if (resposta.status === 404) {
                        throw new Error('Nenhum dado encontrado com o valor inserido.');
                    }
                } catch (erro) {
                    if (i === tentativasMaximas - 1) throw erro;
                    // Aguarda o atraso definido antes da nova tentativa
                    await new Promise(resolve => setTimeout(resolve, atraso));
                    atraso *= 2; // Dobra o tempo de espera
                }
            }
            throw new Error('Não foi possível conectar ao servidor remoto. Tente mais tarde.');
        }

        // LÓGICA DO SERVIÇO 1: CEP
        async function obterCEP() {
            const cepLimpo = document.getElementById('cep-campo').value.replace(/\D/g, '');
            const bloco = document.getElementById('bloco-resposta-cep');

            if (cepLimpo.length !== 8) {
                mostrarMensagemErro('Por favor, digite um CEP válido contendo exatamente 8 dígitos.');
                return;
            }

            bloco.classList.remove('hidden');
            bloco.innerHTML = `<span class="text-indigo-400"><i class="fas fa-spinner animate-spin"></i> Pesquisando...</span>`;

            try {
                const dados = await fazerRequisicaoComSeguranca(`https://brasilapi.com.br/api/cep/v2/${cepLimpo}`);
                bloco.innerHTML = `
                    <div class="space-y-1 bg-slate-900/60 p-2 rounded">
                        <p><strong>Logradouro:</strong> ${dados.street || 'Não disponível'}</p>
                        <p><strong>Bairro:</strong> ${dados.neighborhood || 'Não disponível'}</p>
                        <p><strong>Cidade:</strong> ${dados.city}</p>
                        <p><strong>Estado:</strong> ${dados.state}</p>
                    </div>
                `;
            } catch (erro) {
                bloco.classList.add('hidden');
                mostrarMensagemErro(erro.message || 'Erro ao obter dados do CEP.');
            }
        }

        // LÓGICA DO SERVIÇO 2: DDD
        async function obterDDD() {
            const dddLimpo = document.getElementById('ddd-campo').value.replace(/\D/g, '');
            const bloco = document.getElementById('bloco-resposta-ddd');

            if (dddLimpo.length !== 2) {
                mostrarMensagemErro('Insira um código de área DDD válido (2 números).');
                return;
            }

            bloco.classList.remove('hidden');
            bloco.innerHTML = `<span class="text-indigo-400"><i class="fas fa-spinner animate-spin"></i> Obtendo dados...</span>`;

            try {
                const dados = await fazerRequisicaoComSeguranca(`https://brasilapi.com.br/api/ddd/v1/${dddLimpo}`);
                
                // Exibe as primeiras 10 cidades do vetor para manter o visual limpo
                const cidadesParaExibir = dados.cities.slice(0, 10);
                const diferenca = dados.cities.length - 10;

                let listaCidades = cidadesParaExibir.map(cidade => `
                    <span class="inline-block bg-slate-800 text-slate-300 text-[10px] px-1.5 py-0.5 rounded m-0.5">${cidade}</span>
                `).join('');

                bloco.innerHTML = `
                    <div class="space-y-2 bg-slate-900/60 p-2 rounded">
                        <p><strong>Estado:</strong> ${dados.state}</p>
                        <div>
                            <p class="font-semibold mb-1">Cidades (${dados.cities.length}):</p>
                            <div class="flex flex-wrap max-h-24 overflow-y-auto">${listaCidades} ${diferenca > 0 ? `<span class="text-indigo-400 text-[10px] ml-1 font-bold">+${diferenca}</span>` : ''}</div>
                        </div>
                    </div>
                `;
            } catch (erro) {
                bloco.classList.add('hidden');
                mostrarMensagemErro(erro.message || 'Erro ao obter dados do DDD.');
            }
        }

        // LÓGICA DO SERVIÇO 3: CONSULTA DE CNPJ
        async function obterCNPJ() {
            const cnpjLimpo = document.getElementById('cnpj-campo').value.replace(/\D/g, '');
            const bloco = document.getElementById('bloco-resposta-cnpj');

            if (cnpjLimpo.length !== 14) {
                mostrarMensagemErro('Insira um CNPJ válido com exatamente 14 dígitos.');
                return;
            }

            bloco.classList.remove('hidden');
            bloco.innerHTML = `<span class="text-indigo-400"><i class="fas fa-spinner animate-spin"></i> Pesquisando CNPJ...</span>`;

            try {
                const dados = await fazerRequisicaoComSeguranca(`https://brasilapi.com.br/api/cnpj/v1/${cnpjLimpo}`);
                bloco.innerHTML = `
                    <div class="space-y-1 bg-slate-900/60 p-2 rounded text-[11px]">
                        <p><strong>Razão Social:</strong> ${dados.razao_social || 'Não disponível'}</p>
                        <p><strong>Nome Fantasia:</strong> ${dados.nome_fantasia || 'Não disponível'}</p>
                        <p><strong>Situação Cadastral:</strong> ${dados.descricao_situacao_cadastral || 'Não disponível'}</p>
                        <p><strong>Cidade/UF:</strong> ${dados.municipio} - ${dados.uf}</p>
                    </div>
                `;
            } catch (erro) {
                bloco.classList.add('hidden');
                mostrarMensagemErro(erro.message || 'Erro ao consultar o CNPJ.');
            }
        }

