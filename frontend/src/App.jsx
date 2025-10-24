import { useEffect, useState, useMemo } from 'react'
import axios from 'axios'
import './App.css'
import { FiPercent, FiDivide, FiPlus, FiMinus, FiX } from 'react-icons/fi'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const OP_TYPES = [
  { id: 1, name: 'Ecuación cuadrática', hint: 'a·x² + b·x + c', icon: 'x²' },
  { id: 2, name: 'Porcentaje', hint: 'valor y %', icon: '%' },
  { id: 3, name: 'Regla de tres', hint: 'a → b = ? → c', icon: '∝' },
  { id: 4, name: 'Aritmética', hint: 'x op y', icon: '+' },
]

function OperationSelector({ onSelect }) {
  return (
    <div className="ops-grid">
      {OP_TYPES.map((op) => (
        <button key={op.id} className="op-card" onClick={() => onSelect(op.id)}>
          <div className="op-icon">{op.icon}</div>
          <div className="op-name">{op.name}</div>
          <div className="op-hint">{op.hint}</div>
        </button>
      ))}
    </div>
  )
}

function Keypad({ onInput, onBack, onClear, onEnter, extraButtons }) {
  const nums = [1,2,3,4,5,6,7,8,9,'.',0]
  return (
    <div className="keypad">
      <div className="keys">
        {nums.map((n) => (
          <button key={n} onClick={() => onInput(String(n))} className="key num">{n}</button>
        ))}
        <button className="key action" onClick={onBack}>DEL</button>
        <button className="key clear" onClick={onClear}>CLR</button>
        <button className="key enter" onClick={onEnter}>ENTRAR</button>
      </div>
      {extraButtons && <div className="extra">{extraButtons}</div>}
    </div>
  )
}

function Calculator({ tipo, onResult }) {
  const [field, setField] = useState('a')
  const [values, setValues] = useState({ a: '', b: '', c: '', valor: '', porcentaje: '', x: '', y: '', op: '+' })
  const current = values[field]

  useEffect(() => {
    // reset fields when tipo changes
    setField(tipo === 4 ? 'x' : 'a')
    setValues({ a: '', b: '', c: '', valor: '', porcentaje: '', x: '', y: '', op: '+' })
  }, [tipo])

  function updateFieldRaw(s) {
    setValues((v) => ({ ...v, [field]: s }))
  }

  function handleInput(ch) {
    if (ch === '.' && current.includes('.')) return
    updateFieldRaw((current || '') + ch)
  }
  function handleBack() { updateFieldRaw((current || '').slice(0, -1)) }
  function handleClear() { updateFieldRaw('') }

  async function submit() {
    const id_tipo_operacion = Number(tipo)
    let datos_entrada = {}
    try {
      if (id_tipo_operacion === 1) {
        datos_entrada = { a: Number(values.a || 0), b: Number(values.b || 0), c: Number(values.c || 0) }
      } else if (id_tipo_operacion === 2) {
        datos_entrada = { valor: Number(values.valor || 0), porcentaje: Number(values.porcentaje || 0) }
      } else if (id_tipo_operacion === 3) {
        datos_entrada = { a: Number(values.a || 0), b: Number(values.b || 0), c: Number(values.c || 0) }
      } else if (id_tipo_operacion === 4) {
        datos_entrada = { op: values.op || '+', x: Number(values.x || 0), y: Number(values.y || 0) }
      }
      const res = await axios.post(`${API}/calcular`, { id_tipo_operacion, datos_entrada })
      onResult(res.data)
    } catch (err) {
      const message = err?.response?.data?.message || err.message || 'Error'
      onResult({ error: message })
    }
  }

  const extraButtons = useMemo(() => {
    if (tipo === 4) {
      return (
        <div className="ops-row">
          <button onClick={() => setValues(v => ({ ...v, op: '+' }))} className={values.op==='+'? 'sel':''}><FiPlus/></button>
          <button onClick={() => setValues(v => ({ ...v, op: '-' }))} className={values.op==='-'? 'sel':''}><FiMinus/></button>
          <button onClick={() => setValues(v => ({ ...v, op: '*' }))} className={values.op==='*'? 'sel':''}><FiX/></button>
          <button onClick={() => setValues(v => ({ ...v, op: '/' }))} className={values.op==='/'? 'sel':''}><FiDivide/></button>
        </div>
      )
    }
    if (tipo === 2) {
      return <div className="ops-row"><button onClick={() => setField('valor')} className={field==='valor'? 'sel':''}>Valor</button><button onClick={() => setField('porcentaje')} className={field==='porcentaje'? 'sel':''}>%</button></div>
    }
    if (tipo ===1 || tipo===3) {
      return <div className="ops-row"><button onClick={() => setField('a')} className={field==='a'? 'sel':''}>a</button><button onClick={() => setField('b')} className={field==='b'? 'sel':''}>b</button><button onClick={() => setField('c')} className={field==='c'? 'sel':''}>c</button></div>
    }
    return null
  }, [tipo, field, values.op, values])

  return (
    <div className="calculator">
      <div className="display">
        <div className="display-current"><span className="pill">{field.toUpperCase()}</span> <span className="cursor">{current || '0'}</span></div>
        <div className="display-values">
          {tipo===1 && (
            <div>
              <span className={field==='a'? 'fv sel':'fv'} onClick={()=>setField('a')}>A={values.a || '·'}</span>{' '}
              <span className={field==='b'? 'fv sel':'fv'} onClick={()=>setField('b')}>B={values.b || '·'}</span>{' '}
              <span className={field==='c'? 'fv sel':'fv'} onClick={()=>setField('c')}>C={values.c || '·'}</span>
            </div>
          )}
          {tipo===2 && (
            <div>
              <span className={field==='valor'? 'fv sel':'fv'} onClick={()=>setField('valor')}>Valor={values.valor || '·'}</span>{' '}
              <span className={field==='porcentaje'? 'fv sel':'fv'} onClick={()=>setField('porcentaje')}>%={values.porcentaje || '·'}</span>
            </div>
          )}
          {tipo===3 && (
            <div>
              <span className={field==='a'? 'fv sel':'fv'} onClick={()=>setField('a')}>A={values.a || '·'}</span>{' '}
              <span className={field==='b'? 'fv sel':'fv'} onClick={()=>setField('b')}>B={values.b || '·'}</span>{' '}
              <span className={field==='c'? 'fv sel':'fv'} onClick={()=>setField('c')}>C={values.c || '·'}</span>
            </div>
          )}
          {tipo===4 && (
            <div>
              <span className={field==='x'? 'fv sel':'fv'} onClick={()=>setField('x')}>X={values.x || '·'}</span>{' '}
              <span className='fv'>OP={values.op}</span>{' '}
              <span className={field==='y'? 'fv sel':'fv'} onClick={()=>setField('y')}>Y={values.y || '·'}</span>
            </div>
          )}
        </div>
      </div>

      <Keypad
        onInput={handleInput}
        onBack={handleBack}
        onClear={handleClear}
        onEnter={submit}
        extraButtons={extraButtons}
      />
    </div>
  )
}

function History() {
  const [items, setItems] = useState([])
  useEffect(()=>{ axios.get(`${API}/historial`).then(r=>setItems(r?.data?.data || [])).catch(()=>{}) }, [])
  return (
    <div className="history">
      <h3>Historial</h3>
      <div className="hist-list">
        {items.length===0 && <div className="empty">Sin operaciones</div>}
        {items.map((it) => (
          <div key={it.id_operacion} className="hist-item">
            <div className="hist-top"><strong>{it.tipo_operacion}</strong> · {new Date(it.fecha_creacion).toLocaleString()}</div>
            <div className="hist-body">Entrada: {JSON.stringify(it.datos_entrada)}</div>
            <div className="hist-body">Resultado: {it.resultado}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function OpHistory({ tipo }) {
  const [items, setItems] = useState([])
  useEffect(()=>{
    if (!tipo) return
    axios.get(`${API}/historial`).then(r=>{
      const all = r?.data?.data || []
      setItems(all.filter(it => Number(it.id_tipo_operacion) === Number(tipo)))
    }).catch(()=>{})
  }, [tipo])
  const label = OP_TYPES.find(o=>o.id===tipo)?.name || 'Operación'
  return (
    <div className="history op-history">
      <h3>Historial de {label}</h3>
      <div className="hist-list small">
        {items.length===0 && <div className="empty">Sin operaciones</div>}
        {items.map((it) => (
          <div key={it.id_operacion} className="hist-item">
            <div className="hist-top">{new Date(it.fecha_creacion).toLocaleString()}</div>
            <div className="hist-body">Entrada: {JSON.stringify(it.datos_entrada)}</div>
            <div className="hist-body">Resultado: {it.resultado}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [stage, setStage] = useState('select')
  const [tipo, setTipo] = useState(null)
  const [lastResult, setLastResult] = useState(null)

  function handleSelect(t) { setTipo(t); setStage('calc'); setLastResult(null) }

  return (
    <div className="app-root">
      <header className="top">
        <h1>Calculadora Bonita</h1>
        <p className="subtitle">Selecciona un tipo de operación y usa la calculadora táctil</p>
      </header>

      <main className="main">
        <section className="left">
          {stage==='select' ? <OperationSelector onSelect={handleSelect} /> : <>
            <Calculator tipo={tipo} onResult={setLastResult} />
            <OpHistory tipo={tipo} />
          </>}
          <div className="controls">
            <button onClick={() => { setStage('select'); setTipo(null); setLastResult(null) }} className="ghost">Cambiar operación</button>
          </div>
        </section>

        <aside className="right">
          <div className="result-card">
            <h3>Resultado</h3>
            {lastResult ? (
              <div className="pretty-result">
                {lastResult?.data?.resultado && <div className="res-line"><strong>Resultado:</strong> {lastResult.data.resultado}</div>}
                {Array.isArray(lastResult?.data?.pasos) && lastResult.data.pasos.length>0 && (
                  <div className="res-steps">
                    <div className="steps-title">Procedimiento</div>
                    <ol>
                      {lastResult.data.pasos.map((p,i)=>(<li key={i}>{p}</li>))}
                    </ol>
                  </div>
                )}
                {!lastResult?.data && lastResult?.error && <div className="error">{lastResult.error}</div>}
              </div>
            ) : (
              <pre className="result">Sin cálculo aún</pre>
            )}
          </div>
          <History />
        </aside>
      </main>
    </div>
  )
}
