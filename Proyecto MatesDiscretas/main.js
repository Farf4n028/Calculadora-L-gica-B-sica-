// Este evento espera a que el documento HTML esté completamente cargado antes de ejecutar el código
document.addEventListener('DOMContentLoaded', () => {
    // Obtiene referencias a los elementos del HTML usando sus IDs
    const calculateBtn = document.getElementById('calculate');        // Boton de calcular
    const equationInput = document.getElementById('equation');        // Campo de entrada de la ecuación
    const pValueSelect = document.getElementById('p-value');         // Selector del valor de P
    const qValueSelect = document.getElementById('q-value');         // Selector del valor de Q
    const rValueSelect = document.getElementById('r-value');         // Agregamos selector R
    const sValueSelect = document.getElementById('s-value');         // Agregamos selector S
    const resultDiv = document.getElementById('result');             // Div donde se mostrara el resultado
    const truthTableDiv = document.getElementById('truth-table');    // Div donde se mostrará la tabla de verdad

    // Función que valida la ecuación lógica
    function validateEquation(equation) {
        // Busca todos los operadores lógicos (∧, ∨, ¬, →, ↔) en la ecuación
        const operators = equation.match(/[∧∨¬→↔]/g) || [];
        // Busca todas las variables (p, q, r, s) en la ecuación
        const variables = equation.match(/[pqrs]/g) || [];
        // Crea un array con variables únicas (elimina duplicados)
        const uniqueVariables = [...new Set(variables)];

        // Verifica que no exceda 4 operadores
        if (operators.length > 4) {
            throw new Error('La ecuación no puede tener más de 4 operadores');
        }
        // Verifica que tenga al menos 1 operador
        if (operators.length < 1) {
            throw new Error('La ecuación debe tener al menos 1 operador');
        }
        // Verifica que no exceda 4 variables diferentes
        if (uniqueVariables.length > 4) {
            throw new Error('La ecuación no puede tener más de 4 variables diferentes');
        }
        // Verifica que tenga al menos 2 variables diferentes
        if (uniqueVariables.length < 2) {
            throw new Error('La ecuación debe tener al menos 2 variables diferentes');
        }
    }

    // Función que evalúa la ecuación con los valores dados
    function evaluateEquation(equation, p, q, r = false, s = false) {
        // Primero convertimos los valores booleanos a números
        const evalP = p ? 1 : 0;
        const evalQ = q ? 1 : 0;
        const evalR = r ? 1 : 0;
        const evalS = s ? 1 : 0;

        // Reemplazamos las variables con sus valores
        let jsExpression = equation
            .replace(/p/g, evalP.toString())
            .replace(/q/g, evalQ.toString())
            .replace(/r/g, evalR.toString())
            .replace(/s/g, evalS.toString());

        // Reemplazamos los operadores lógicos
        jsExpression = jsExpression
            .replace(/∧/g, '&&')
            .replace(/∨/g, '||')
            .replace(/¬/g, '!')
            .replace(/→/g, function(match) {
                return '<='; // Cambiamos >= por <= para la implicación
            })
            .replace(/↔/g, '===');

        try {
            // Envolvemos la expresión en paréntesis para asegurar la evaluación correcta
            const result = eval('(' + jsExpression + ')');
            return Boolean(result); // Convertimos el resultado a booleano
        } catch (error) {
            console.error('Error al evaluar:', error);
            throw new Error('Ecuación inválida');
        }
    }

    // Función que genera la tabla de verdad
    function generateTruthTable(equation) {
        // Crea un elemento tabla
        const table = document.createElement('table');
        
        // Determinar qué variables se usan en la ecuación
        const variables = [...new Set(equation.match(/[pqrs]/g) || [])].sort();
        
        // Crear encabezado
        const header = table.createTHead();
        const headerRow = header.insertRow();
        
        // Agregar columnas para cada variable usada
        [...variables, 'Resultado'].forEach(text => {
            const th = document.createElement('th');
            th.textContent = text;
            headerRow.appendChild(th);
        });

        // Crear todas las combinaciones posibles para las variables usadas
        const combinations = [];
        const numCombinations = Math.pow(2, variables.length);
        
        for (let i = 0; i < numCombinations; i++) {
            const combination = {};
            variables.forEach((variable, index) => {
                combination[variable] = !!(i & (1 << (variables.length - 1 - index)));
            });
            combinations.push(combination);
        }

        // Crea el cuerpo de la tabla
        const tbody = table.createTBody();
        combinations.forEach(combination => {
            const row = tbody.insertRow();
            
            // Agregar celdas para cada variable
            variables.forEach(variable => {
                row.insertCell().textContent = combination[variable] ? 'V' : 'F';
            });
            
            try {
                const result = evaluateEquation(
                    equation,
                    combination['p'] || false,
                    combination['q'] || false,
                    combination['r'] || false,
                    combination['s'] || false
                );
                row.insertCell().textContent = result ? 'V' : 'F';
            } catch (error) {
                row.insertCell().textContent = 'Error';
            }
        });

        return table;
    }

    // Agrega el evento click al botón de calcular
    calculateBtn.addEventListener('click', () => {
        // Obtiene la ecuación y los valores de P y Q
        const equation = equationInput.value.trim();
        const p = pValueSelect.value === 'true';    // Convierte el valor de P a booleano
        const q = qValueSelect.value === 'true';    // Convierte el valor de Q a booleano
        const r = rValueSelect.value === 'true';    // Agregamos R
        const s = sValueSelect.value === 'true';    // Agregamos S

        try {
            // Valida la ecuación
            validateEquation(equation);

            // Evalúa la ecuación con los valores seleccionados
            const result = evaluateEquation(equation, p, q, r, s);
            // Muestra el resultado
            resultDiv.textContent = `Resultado: ${result ? 'Verdadero' : 'Falso'}`;

            // Limpia y genera la nueva tabla de verdad
            truthTableDiv.innerHTML = '';
            truthTableDiv.appendChild(generateTruthTable(equation));
        } catch (error) {
            // Si hay un error, lo muestra y limpia la tabla
            resultDiv.textContent = `Error: ${error.message}`;
            truthTableDiv.innerHTML = '';
        }
    });
});
