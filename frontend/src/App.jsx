import { useEffect, useState, useMemo } from 'react'
import axios from 'axios'
import './App.css'
import { FiPercent, FiDivide, FiPlus, FiMinus, FiX } from 'react-icons/fi'
import 'katex/dist/katex.min.css'
import { BlockMath, InlineMath } from 'react-katex'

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

function History({ onSelectItem }) {
  const [items, setItems] = useState([])
  useEffect(()=>{ axios.get(`${API}/historial`).then(r=>setItems(r?.data?.data || [])).catch(()=>{}) }, [])
  return (
    <div className="history">
      <h3>Historial</h3>
      <div className="hist-list">
        {items.length===0 && <div className="empty">Sin operaciones</div>}
        {items.map((it) => (
          <div key={it.id_operacion} className="hist-item clickable" onClick={()=> onSelectItem && onSelectItem(it)}>
            <div className="hist-top"><strong>{it.tipo_operacion}</strong> · {new Date(it.fecha_creacion).toLocaleString()}</div>
            <div className="hist-body">Entrada: {JSON.stringify(it.datos_entrada)}</div>
            <div className="hist-body">Resultado: {it.resultado}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function MathResultView({ data, error }){
  if (error) return <div className="error">{error}</div>
  if (!data) return <pre className="result">Sin cálculo</pre>
  const { id_tipo_operacion, datos_entrada, resultado, pasos } = data
  const t = Number(id_tipo_operacion)
  const lines = buildMath(t, datos_entrada, resultado, pasos)
  return (
    <div className="math-view">
      {lines.map((line, idx) => (
        <div key={idx} className="math-line">
          {line.type === 'block' ? <BlockMath math={line.tex} /> : <InlineMath math={line.tex} />}
          {line.note && <div className="note">{line.note}</div>}
        </div>
      ))}
    </div>
  )
}

function buildMath(t, input = {}, result, rawSteps = []){
  const lines = []
  try {
    if (t === 1){
      const a = Number(input.a), b = Number(input.b), c = Number(input.c)
      const D = b*b - 4*a*c
      lines.push({ type:'block', tex: `${a}x^{2} + ${b}x + ${c} = 0` })
      lines.push({ type:'block', tex: `D = b^{2}-4ac = ${b}^{2} - 4\\cdot ${a} \\cdot ${c} = ${D}` })
      if (D < 0){
        lines.push({ type:'block', tex: `\\text{No tiene raíces reales}` })
      } else {
        lines.push({ type:'block', tex: `x = \\frac{-b \\pm \\sqrt{D}}{2a} = \\frac{-(${b}) \\pm \\sqrt{${D}}}{2\\cdot ${a}}` })
        if (typeof result === 'string' && result.includes('x1=')){
          const [x1s, x2s] = result.split(',').map(s=>s.split('=')[1])
          lines.push({ type:'block', tex: `x_{1} = ${x1s} \\quad , \\quad x_{2} = ${x2s}` })
        }
      }
    } else if (t === 2){
      const valor = Number(input.valor), p = Number(input.porcentaje)
      const expr = `\\text{Resultado} = \\frac{${valor} \\cdot ${p}}{100}`
      lines.push({ type:'block', tex: expr })
      lines.push({ type:'block', tex: `= ${Number(result)}` })
    } else if (t === 3){
      const a = Number(input.a), b = Number(input.b), c = Number(input.c)
      lines.push({ type:'block', tex: `\\frac{a}{b} = \\frac{?}{c} \\Rightarrow x = \\frac{b \\cdot c}{a}` })
      lines.push({ type:'block', tex: `x = \\frac{${b} \\cdot ${c}}{${a}} = ${Number(result)}` })
    } else if (t === 4){
      const x = Number(input.x), y = Number(input.y), op = input.op || '+'
      const safeOp = op === 'x' ? '\\cdot' : (op === '*' ? '\\cdot' : op)
      lines.push({ type:'block', tex: `${x} ${safeOp} ${y} = ${result}` })
    }
  } catch(e){
    // fallback
  }
  if (Array.isArray(rawSteps) && rawSteps.length){
    lines.push({ type:'block', tex: `\\text{Procedimiento:}` })
    rawSteps.forEach((s)=>{
      const tex = toTex(s)
      lines.push({ type:'block', tex })
    })
  }
  if (!lines.length) {
    lines.push({ type:'block', tex: `\\text{Resultado: } ${String(result)}` })
  }
  return lines
}

function toTex(s){
  if (!s) return '\\text{}'
  let t = String(s)
  t = t.replaceAll('^2', '^{2}')
  t = t.replaceAll('*', ' \\cdot ')
  t = t.replaceAll('sqrt', '\\sqrt')
  t = t.replaceAll('→', ' \\to ')
  return t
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
  const [modalItem, setModalItem] = useState(null)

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
              <MathResultView data={lastResult?.data} error={lastResult?.error} />
            ) : (
              <pre className="result">Sin cálculo aún</pre>
            )}
          </div>
          <History onSelectItem={setModalItem} />
        </aside>
      </main>
      <HistoryModal item={modalItem} onClose={()=>setModalItem(null)} />
    </div>
  )
}

function HistoryModal({ item, onClose }){
  if (!item) return null
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e)=>e.stopPropagation()}>
        <div className="modal-header">
          <h3>Detalle de operación</h3>
          <button className="close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <MathResultView data={{
            resultado: item.resultado,
            pasos: item.pasos,
            id_tipo_operacion: item.id_tipo_operacion,
            datos_entrada: item.datos_entrada,
          }} />
        </div>
      </div>
    </div>
  )
}
