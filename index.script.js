// Função auxiliar para exibir feedback visual de erro no ecrã de forma limpa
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
            bloco.innerHTML = `<span class="text-indigo-400"><i class="fas fa-spinner animate-spin"></i> A pesquisar...</span>`;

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

        async function obterDDD() {
            const dddLimpo = document.getElementById('ddd-campo').value.replace(/\D/g, '');
            const bloco = document.getElementById('bloco-resposta-ddd');

            if (dddLimpo.length !== 2) {
                mostrarMensagemErro('Insira um código de área DDD válido (2 números).');
                return;
            }

            bloco.classList.remove('hidden');
            bloco.innerHTML = `<span class="text-indigo-400"><i class="fas fa-spinner animate-spin"></i> A obter dados...</span>`;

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

        // LÓGICA DO SERVIÇO 3: FERIADOS NACIONAIS
        async function obterFeriados() {
            const anoSelecao = document.getElementById('ano-campo').value;
            const bloco = document.getElementById('bloco-resposta-feriados');

            bloco.classList.remove('hidden');
            bloco.innerHTML = `<span class="text-indigo-400"><i class="fas fa-spinner animate-spin"></i> A ler feriados...</span>`;

            try {
                const dados = await fazerRequisicaoComSeguranca(`https://brasilapi.com.br/api/feriados/v1/${anoSelecao}`);
                
                let conteudoHTML = dados.map(item => {
                    const dataObj = new Date(item.date);
                    const dataFormatada = dataObj.toLocaleDateString('pt-PT', {
                        timeZone: 'UTC',
                        day: '2-digit',
                        month: 'short'
                    });

                    return `
                        <div class="flex justify-between items-center p-1.5 bg-slate-800/40 rounded border-l-2 border-indigo-500">
                            <span class="font-medium text-[11px] text-white">${item.name}</span>
                            <span class="text-[10px] bg-indigo-500/15 text-indigo-300 px-1 py-0.5 rounded">${dataFormatada}</span>
                        </div>
                    `;
                }).join('');

                bloco.innerHTML = `
                    <div class="space-y-1.5 bg-slate-900/60 p-2 rounded">
                        <p class="font-semibold text-xs mb-1">Total: ${dados.length} feriados</p>
                        ${conteudoHTML}
                    </div>
                `;
            } catch (erro) {
                bloco.classList.add('hidden');
                mostrarMensagemErro(erro.message || 'Erro ao processar feriados.');
            }
        }
