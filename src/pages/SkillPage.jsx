import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { skills } from '../data/skills'
import OLSResults from '../components/OLSResults'
import Toast from '../components/Toast'

const WIZARD_STEPS = [
  { key: 'xVar', label: 'What is your x variable?', placeholder: 'e.g. Study Hours', hint: 'The variable that does the predicting.' },
  { key: 'xUnit', label: 'What is the unit for x?', placeholder: 'e.g. Hours', hint: 'How is it measured?' },
  { key: 'yVar', label: 'What is your y variable?', placeholder: 'e.g. Exam Grade', hint: 'The variable you want to predict.' },
  { key: 'yUnit', label: 'What is the unit for y?', placeholder: 'e.g. Points', hint: 'How is it measured?' },
]

function Skill1Content({ skill, navigate }) {
  const [wizardStep, setWizardStep] = useState(0)
  const [wizardData, setWizardData] = useState({ xVar: '', xUnit: '', yVar: '', yUnit: '' })
  const [wizardComplete, setWizardComplete] = useState(false)
  const [xVal, setXVal] = useState('')
  const [yVal, setYVal] = useState('')
  const [pairs, setPairs] = useState([])
  const [notification, setNotification] = useState(null)

  const currentStep = WIZARD_STEPS[wizardStep]

  const handleNext = () => {
    if (wizardStep < WIZARD_STEPS.length - 1) {
      setWizardStep(prev => prev + 1)
    } else {
      setWizardComplete(true)
    }
  }

  const handleBack = () => {
    if (wizardComplete) {
      setWizardComplete(false)
    } else if (wizardStep > 0) {
      setWizardStep(prev => prev - 1)
    } else {
      navigate('/')
    }
  }

  const handleAddPair = () => {
    if (xVal.trim() && yVal.trim() && !isNaN(parseFloat(xVal)) && !isNaN(parseFloat(yVal))) {
      setPairs([...pairs, { x: parseFloat(xVal), y: parseFloat(yVal) }])
      setXVal('')
      setYVal('')
    }
  }

  const handleRemovePair = (index) => {
    setPairs(pairs.filter((_, i) => i !== index))
  }

  const handleSave = () => {
    try {
      const existing = JSON.parse(localStorage.getItem('econskills-results') || '[]')
      existing.push({
        skillId: skill.id,
        skillName: skill.name,
        data: `${wizardData.xVar} → ${wizardData.yVar} | ${pairs.length} data pairs`,
        wizardData,
        pairs,
        timestamp: new Date().toISOString()
      })
      localStorage.setItem('econskills-results', JSON.stringify(existing))
      setNotification({ message: 'Result saved successfully!', type: 'success' })
    } catch (err) {
      setNotification({ message: 'Failed to save result.', type: 'error' })
    }
  }

  return (
    <div className="skill-page">
      <div className="skill-page-inner">
        <button className="back-btn" onClick={handleBack} id="back-btn">
          <span className="back-arrow">←</span>
          {wizardComplete ? 'Back to Setup' : wizardStep === 0 ? 'Back to Skills' : 'Back'}
        </button>

        <div className="skill-page-header">
          <span className="skill-page-icon">{skill.icon}</span>
          <div>
            <h1 className="skill-page-title">{skill.name}</h1>
            <p className="skill-page-tagline">{skill.tagline}</p>
          </div>
        </div>

        {!wizardComplete ? (
          <div className="wizard-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 className="wizard-question" style={{ marginBottom: '12px' }}>{currentStep.label}</h2>
            <div className="wizard-input-group" style={{ marginBottom: '16px' }}>
              <input
                type="text"
                className="data-input"
                placeholder={currentStep.placeholder}
                value={wizardData[currentStep.key]}
                onChange={(e) => setWizardData({ ...wizardData, [currentStep.key]: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && wizardData[currentStep.key].trim()) {
                    handleNext()
                  }
                }}
                autoFocus
              />
            </div>
            <p className="explanation-text" style={{ marginBottom: '32px' }}>{currentStep.hint}</p>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button 
                className="wizard-btn primary" 
                onClick={handleNext} 
                disabled={!wizardData[currentStep.key].trim()}
                id="wizard-next-btn"
              >
                {wizardStep < WIZARD_STEPS.length - 1 ? 'Next' : 'Enter Data'}
              </button>
            </div>
          </div>
        ) : (
          <div className="data-section">
            <div className="wizard-card" style={{ maxWidth: '800px', margin: '0 auto', marginBottom: '32px' }}>
              <h2 className="wizard-question" style={{ marginBottom: '24px' }}>Enter Your Data</h2>
              <div className="data-inputs" style={{ flexDirection: 'row', gap: '24px', alignItems: 'flex-start' }}>
                <div className="data-field" style={{ flex: 1 }}>
                  <label className="data-label">{wizardData.xVar}</label>
                  <input
                    type="number"
                    className="data-input"
                    placeholder={`e.g. 5`}
                    value={xVal}
                    onChange={(e) => setXVal(e.target.value)}
                  />
                  <p className="explanation-text" style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                    Unit: {wizardData.xUnit}
                  </p>
                </div>
                <div className="data-field" style={{ flex: 1 }}>
                  <label className="data-label">{wizardData.yVar}</label>
                  <input
                    type="number"
                    className="data-input"
                    placeholder={`e.g. 10`}
                    value={yVal}
                    onChange={(e) => setYVal(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddPair()
                    }}
                  />
                  <p className="explanation-text" style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                    Unit: {wizardData.yUnit}
                  </p>
                </div>
                <button 
                  className="wizard-btn primary" 
                  onClick={handleAddPair}
                  disabled={!xVal.trim() || !yVal.trim() || isNaN(parseFloat(xVal)) || isNaN(parseFloat(yVal))}
                  style={{ alignSelf: 'flex-start', marginTop: '32px', whiteSpace: 'nowrap' }}
                >
                  Add Pair
                </button>
              </div>

              {pairs.length > 0 && (
                <div className="pairs-list" style={{ marginTop: '32px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #ebebeb' }}>
                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#484848' }}>{wizardData.xVar || 'x'}</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#484848' }}>{wizardData.yVar || 'y'}</th>
                        <th style={{ padding: '12px', textAlign: 'right', fontWeight: '600', color: '#484848' }}>Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pairs.map((p, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #ebebeb' }}>
                          <td style={{ padding: '12px', color: '#484848' }}>{p.x}</td>
                          <td style={{ padding: '12px', color: '#484848' }}>{p.y}</td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <button 
                              className="remove-pair-btn" 
                              onClick={() => handleRemovePair(i)} 
                              style={{ color: '#FF385C', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500' }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="explanation-text" style={{ fontSize: '0.9rem', color: '#717171', margin: 0, textAlign: 'left' }}>
                    {pairs.length} pair{pairs.length === 1 ? '' : 's'} added
                  </p>
                </div>
              )}
            </div>

            {pairs.length >= 2 && (
              <>
                <div style={{ marginTop: '32px' }}>
                  <OLSResults pairs={pairs} wizardData={wizardData} />
                </div>
                <div className="skill-page-actions" style={{ display: 'flex', justifyContent: 'center', marginTop: '32px', paddingBottom: '64px' }}>
                  <button className="wizard-btn primary" onClick={handleSave} id="save-result-btn" style={{ background: '#484848' }}>
                    💾 Save Result
                  </button>
                </div>
              </>
            )}
          </div>
        )}
        {notification && (
          <Toast 
            message={notification.message} 
            type={notification.type} 
            onExited={() => setNotification(null)} 
          />
        )}
      </div>
    </div>
  )
}

export default function SkillPage() {
  const { skillId } = useParams()
  const navigate = useNavigate()
  const skill = skills.find((s) => s.id === skillId)
  
  const [currentScreen, setCurrentScreen] = useState('goal')
  const [goal, setGoal] = useState(null)
  const [source, setSource] = useState(null)
  const [savedResults, setSavedResults] = useState([])
  const [estimates, setEstimates] = useState(null)
  const [manualB0, setManualB0] = useState('')
  const [manualB1, setManualB1] = useState('')
  const [xValue, setXValue] = useState('')
  const [yValue, setYValue] = useState('')
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    if (currentScreen === 'saved-list') {
      const stored = localStorage.getItem('econskills-results')
      if (stored) {
        const results = JSON.parse(stored)
        setSavedResults(results.filter(r => r.skillId === 'ols-estimator' || r.skillId === 'skill-1'))
      }
    }
  }, [currentScreen])

  const calculateOLS = (pairs) => {
    const n = pairs.length;
    const meanX = pairs.reduce((acc, p) => acc + p.x, 0) / n;
    const meanY = pairs.reduce((acc, p) => acc + p.y, 0) / n;
    let num = 0, den = 0;
    pairs.forEach(p => {
      num += (p.x - meanX) * (p.y - meanY);
      den += Math.pow(p.x - meanX, 2);
    });
    const b1 = num / den;
    const b0 = meanY - b1 * meanX;
    return { b0, b1 };
  }

  const handleSelectSaved = (result) => {
    const { b0, b1 } = calculateOLS(result.pairs);
    setEstimates({ b0: b0.toFixed(4), b1: b1.toFixed(4) });
    setCurrentScreen('saved-confirm');
  }

  if (skill?.id === 'ols-estimator') {
    return <Skill1Content skill={skill} navigate={navigate} />
  }

  if (!skill) {
    return (
      <div className="skill-page">
        <div className="skill-page-inner">
          <button className="back-btn" onClick={() => navigate('/')} id="back-btn">
            ← Back to Skills
          </button>
          <h1>Skill not found</h1>
        </div>
      </div>
    )
  }

  const handleBack = () => {
    if (currentScreen === 'results') {
      setCurrentScreen(goal === 'residual' ? 'enter-y' : 'enter-x')
    } else if (currentScreen === 'enter-y') {
      setCurrentScreen('enter-x')
    } else if (currentScreen === 'enter-x') {
      setCurrentScreen(source === 'saved' ? 'saved-confirm' : 'manual-entry')
    } else if (currentScreen === 'saved-confirm') {
      setCurrentScreen('saved-list')
    } else if (currentScreen === 'manual-entry') {
      setCurrentScreen('source')
    } else if (currentScreen === 'saved-list') {
      setCurrentScreen('source')
    } else if (currentScreen === 'source') {
      setCurrentScreen('goal')
    } else {
      navigate('/')
    }
  }

  const getBackText = () => {
    if (currentScreen === 'results') return goal === 'residual' ? 'Back to y value' : 'Back to x value'
    if (currentScreen === 'enter-y') return 'Back to x value'
    if (currentScreen === 'enter-x') return source === 'saved' ? 'Back to Confirmation' : 'Back to Manual Entry'
    if (currentScreen === 'saved-confirm') return 'Back to Saved Results'
    if (currentScreen === 'manual-entry') return 'Back to Source Selection'
    if (currentScreen === 'saved-list') return 'Back to Source Selection'
    if (currentScreen === 'source') return 'Back to Goal Selection'
    return 'Back to Skills'
  }

  const handleSourceContinue = () => {
    if (source === 'saved') {
      setCurrentScreen('saved-list')
    } else if (source === 'manual') {
      setCurrentScreen('manual-entry')
    }
  }

  return (
    <div className="skill-page">
      <div className="skill-page-inner">
        <button className="back-btn" onClick={handleBack} id="back-btn">
          <span className="back-arrow">←</span>
          {getBackText()}
        </button>

        <div className="skill-page-header">
          <span className="skill-page-icon">{skill.icon}</span>
          <div>
            <h1 className="skill-page-title">{skill.name}</h1>
            <p className="skill-page-tagline">{skill.tagline}</p>
          </div>
        </div>

        {currentScreen === 'goal' && (
          <>
            <div className="skills-grid" style={{ paddingBottom: '32px' }}>
              <div 
                className="skill-card" 
                onClick={() => setGoal('predicted')}
                style={{ 
                  cursor: 'pointer', 
                  borderColor: goal === 'predicted' ? '#FF385C' : '#ebebeb',
                  boxShadow: goal === 'predicted' ? '0 8px 30px rgba(255, 56, 92, 0.15)' : '',
                  position: 'relative'
                }}
              >
                <div className="card-icon">📈</div>
                <h2 className="card-title">Predicted Value ŷ</h2>
                <p className="card-tagline">
                  You have a specific x value and you want to know what y the regression line predicts for it. Formula: ŷ = β̂₀ + β̂₁ × x
                </p>
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    document.getElementById('predicted-explanation')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  style={{ position: 'absolute', bottom: '16px', right: '16px', color: '#FF385C', fontSize: '1.2rem', cursor: 'pointer', opacity: 0.8 }}
                >
                  ↓
                </div>
              </div>
              
              <div 
                className="skill-card" 
                onClick={() => setGoal('residual')}
                style={{ 
                  cursor: 'pointer',
                  borderColor: goal === 'residual' ? '#FF385C' : '#ebebeb',
                  boxShadow: goal === 'residual' ? '0 8px 30px rgba(255, 56, 92, 0.15)' : '',
                  position: 'relative'
                }}
              >
                <div className="card-icon">📏</div>
                <h2 className="card-title">Residual û</h2>
                <p className="card-tagline">
                  You have a specific x value and the actual y value and you want to know how far the prediction was from reality. Formula: û = y − ŷ
                </p>
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    document.getElementById('residual-explanation')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  style={{ position: 'absolute', bottom: '16px', right: '16px', color: '#FF385C', fontSize: '1.2rem', cursor: 'pointer', opacity: 0.8 }}
                >
                  ↓
                </div>
              </div>
            </div>

            {goal && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button className="wizard-btn primary" onClick={() => setCurrentScreen('source')}>
                  Continue
                </button>
              </div>
            )}

            <div className="explanation-box" style={{ marginTop: '48px', background: '#f7f7f7' }}>
              <div className="explanation-section">
                <h3 className="explanation-title" style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Which one do you need?</h3>
                
                <h4 id="predicted-explanation" style={{ fontSize: '1.1rem', fontWeight: '600', color: '#484848', marginBottom: '12px', paddingTop: '16px' }}>📈 Predicted Value ŷ</h4>
                <p className="explanation-text">Use this if you want to make a forecast or answer a what-if question.</p>
                <div style={{ height: '16px' }}></div>
                <p className="explanation-text">If you already ran a regression and want to know what y the model expects for a specific x, this is what you need.</p>
                <div style={{ height: '16px' }}></div>
                <p className="explanation-text" style={{ fontWeight: '600' }}>Examples:</p>
                <ul style={{ margin: '8px 0 0 24px', color: '#717171', fontSize: '1.05rem', lineHeight: '1.5' }}>
                  <li>A student who wants to know what grade the model predicts if they study 6 hours.</li>
                  <li>A business owner who wants to know predicted sales if they spend $5000 on advertising.</li>
                  <li>A researcher who wants to know the expected output for a given input.</li>
                </ul>
                <div style={{ height: '16px' }}></div>
                <p className="explanation-text"><span style={{ fontWeight: '600' }}>Note:</span> You only need β̂₀, β̂₁ and an x value.</p>
                
                <div style={{ height: '32px', borderBottom: '1px solid #ebebeb', marginBottom: '32px' }}></div>

                <h4 id="residual-explanation" style={{ fontSize: '1.1rem', fontWeight: '600', color: '#484848', marginBottom: '12px', paddingTop: '16px' }}>📏 Residual û</h4>
                <p className="explanation-text">Use this if you want to measure how accurate the model was.</p>
                <div style={{ height: '16px' }}></div>
                <p className="explanation-text">If you already know the actual y value and want to see how far the model's prediction was from reality, this is what you need.</p>
                <div style={{ height: '16px' }}></div>
                <p className="explanation-text" style={{ fontWeight: '600' }}>Examples:</p>
                <ul style={{ margin: '8px 0 0 24px', color: '#717171', fontSize: '1.05rem', lineHeight: '1.5' }}>
                  <li>A student who scored 80 but the model predicted 75 and wants to know the difference.</li>
                  <li>An analyst checking how well the regression fits real data.</li>
                  <li>Anyone checking if the model is overestimating or underestimating.</li>
                </ul>
                <div style={{ height: '16px' }}></div>
                <p className="explanation-text"><span style={{ fontWeight: '600' }}>Note:</span> You need β̂₀, β̂₁, an x value, and the actual y value.</p>
              </div>
            </div>
          </>
        )}

        {currentScreen === 'source' && (
          <>
            <div className="explanation-box" style={{ marginBottom: '32px' }}>
              <div className="explanation-section">
                <h3 className="explanation-title">How do you have your β̂₀ and β̂₁?</h3>
                <p className="explanation-text">
                  β̂₀ and β̂₁ are the two estimates you get from running a simple regression. β̂₀ is the intercept — the value of y when x is zero. β̂₁ is the slope — how much y changes for every 1 unit increase in x. You can load these from a saved Skill 1 result or type them in yourself.
                </p>
              </div>
            </div>

            <div className="skills-grid" style={{ paddingBottom: '32px' }}>
              <div 
                className="skill-card" 
                onClick={() => setSource('saved')}
                style={{ 
                  cursor: 'pointer', 
                  borderColor: source === 'saved' ? '#FF385C' : '#ebebeb',
                  boxShadow: source === 'saved' ? '0 8px 30px rgba(255, 56, 92, 0.15)' : ''
                }}
              >
                <div className="card-icon">💾</div>
                <h2 className="card-title">Use saved Skill 1 data</h2>
                <p className="card-tagline">
                  Load β̂₀ and β̂₁ automatically from a result you saved in Skill 1.
                </p>
              </div>
              
              <div 
                className="skill-card" 
                onClick={() => setSource('manual')}
                style={{ 
                  cursor: 'pointer',
                  borderColor: source === 'manual' ? '#FF385C' : '#ebebeb',
                  boxShadow: source === 'manual' ? '0 8px 30px rgba(255, 56, 92, 0.15)' : ''
                }}
              >
                <div className="card-icon">✏️</div>
                <h2 className="card-title">Enter manually</h2>
                <p className="card-tagline">
                  Type in β̂₀ and β̂₁ yourself. Use this if you have the values from class or a textbook.
                </p>
              </div>
            </div>

            {source && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button className="wizard-btn primary" onClick={handleSourceContinue}>
                  Continue
                </button>
              </div>
            )}
          </>
        )}

        {currentScreen === 'saved-list' && (
          <div className="saved-data-selection">
            {savedResults.length > 0 ? (
              <>
                <h3 className="explanation-title" style={{ marginBottom: '16px' }}>Select a saved Skill 1 result</h3>
                <div className="saved-list">
                  {savedResults.map((result, idx) => {
                    const dateObj = new Date(result.timestamp)
                    const formattedDate = `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}/${dateObj.getFullYear()}`
                    return (
                      <div 
                        key={idx} 
                        className="saved-item"
                        onClick={() => handleSelectSaved(result)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="saved-item-info">
                          <span className="saved-skill-name">{result.data}</span>
                          <span className="saved-date">{formattedDate}</span>
                        </div>
                        <span className="btn-arrow">→</span>
                      </div>
                    )
                  })}
                </div>
              </>
            ) : (
              <div className="coming-soon-container" style={{ textAlign: 'center', padding: '40px', background: '#f7f7f7', borderRadius: '16px' }}>
                <h3 className="explanation-title" style={{ marginBottom: '12px' }}>You have no saved Skill 1 results yet.</h3>
                <p className="explanation-text" style={{ marginBottom: '24px' }}>Go to Skill 1 to run a regression and save your result first.</p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  <button className="wizard-btn primary" onClick={() => navigate('/skill/ols-estimator')}>Go to Skill 1</button>
                </div>
              </div>
            )}
          </div>
        )}

        {currentScreen === 'saved-confirm' && estimates && (
          <div className="wizard-card" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
            <h2 className="wizard-question" style={{ marginBottom: '24px' }}>Your estimates from Skill 1</h2>
            <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#FF385C', marginBottom: '8px' }}>
              β̂₀ = {estimates.b0}
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#FF385C', marginBottom: '24px' }}>
              β̂₁ = {estimates.b1}
            </div>
            <p className="explanation-text" style={{ marginBottom: '32px' }}>
              β̂₀ is the intercept. β̂₁ is the slope. These will be used to calculate your result.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button 
                className="wizard-btn primary"
                onClick={() => setCurrentScreen('enter-x')}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {currentScreen === 'manual-entry' && (
          <div className="wizard-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 className="wizard-question" style={{ marginBottom: '12px' }}>Enter your regression estimates</h2>
            <p className="explanation-text" style={{ marginBottom: '32px' }}>
              These are the two values that define your regression line. You can find them in your Skill 1 results, your class notes, or your textbook.
            </p>

            <div className="data-inputs" style={{ flexDirection: 'column', gap: '24px', marginBottom: '32px' }}>
              <div className="data-field">
                <label className="data-label">β̂₀ (Intercept)</label>
                <input 
                  type="number" 
                  className="data-input" 
                  placeholder="e.g. 2.5" 
                  value={manualB0} 
                  onChange={(e) => setManualB0(e.target.value)} 
                />
                <p className="explanation-text" style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                  This is the value of y when x is zero. It is the starting point of your regression line.
                </p>
              </div>

              <div className="data-field">
                <label className="data-label">β̂₁ (Slope)</label>
                <input 
                  type="number" 
                  className="data-input" 
                  placeholder="e.g. 1.3" 
                  value={manualB1} 
                  onChange={(e) => setManualB1(e.target.value)} 
                />
                <p className="explanation-text" style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                  This is how much y changes for every 1 unit increase in x.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button 
                className="wizard-btn primary" 
                disabled={manualB0.trim() === '' || manualB1.trim() === '' || isNaN(parseFloat(manualB0)) || isNaN(parseFloat(manualB1))}
                onClick={() => {
                  setEstimates({ b0: parseFloat(manualB0), b1: parseFloat(manualB1) })
                  setCurrentScreen('enter-x')
                }}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {['enter-x', 'enter-y'].includes(currentScreen) && estimates && (
          <div style={{ background: '#f7f7f7', border: '1px solid #ebebeb', padding: '12px 24px', borderRadius: '12px', maxWidth: '600px', margin: '0 auto 24px auto', textAlign: 'center', color: '#484848', fontWeight: '600', fontSize: '0.95rem' }}>
            β̂₀ = {estimates.b0} &nbsp;&middot;&nbsp; β̂₁ = {estimates.b1}
          </div>
        )}

        {currentScreen === 'results' && estimates && (
          <div style={{ background: '#f7f7f7', border: '1px solid #ebebeb', padding: '12px 24px', borderRadius: '12px', maxWidth: '600px', margin: '0 auto 24px auto', textAlign: 'center', color: '#484848', fontWeight: '600', fontSize: '0.95rem' }}>
            β̂₀ = {estimates.b0} &nbsp;&middot;&nbsp; β̂₁ = {estimates.b1} &nbsp;&middot;&nbsp; x = {xValue}
          </div>
        )}

        {currentScreen === 'enter-x' && (
          <div className="wizard-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 className="wizard-question" style={{ marginBottom: '12px' }}>Enter your x value</h2>
            <p className="explanation-text" style={{ marginBottom: '32px' }}>
              This is the specific value of x you want the model to predict y for. For example if your x variable is study hours and you want to know the predicted exam grade for someone who studied 6 hours, enter 6 here.
            </p>

            <div className="data-inputs" style={{ flexDirection: 'column', gap: '24px', marginBottom: '32px' }}>
              <div className="data-field">
                <label className="data-label">x value</label>
                <input 
                  type="number" 
                  className="data-input" 
                  placeholder="e.g. 6" 
                  value={xValue} 
                  onChange={(e) => setXValue(e.target.value)} 
                />
                <p className="explanation-text" style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                  Enter any value of x. The model will calculate the predicted y for this x.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button 
                className="wizard-btn primary" 
                disabled={xValue.trim() === '' || isNaN(parseFloat(xValue))}
                onClick={() => {
                  if (goal === 'residual') {
                    setCurrentScreen('enter-y')
                  } else {
                    setCurrentScreen('results')
                  }
                }}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {currentScreen === 'enter-y' && (
          <div className="wizard-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 className="wizard-question" style={{ marginBottom: '12px' }}>Enter the actual y value</h2>
            <p className="explanation-text" style={{ marginBottom: '32px' }}>
              This is the real value of y that you observed for this x. For example if someone studied 6 hours and actually scored 72 on the exam, enter 72 here. We need this to calculate how far the model's prediction was from reality.
            </p>

            <div className="data-inputs" style={{ flexDirection: 'column', gap: '24px', marginBottom: '32px' }}>
              <div className="data-field">
                <label className="data-label">Actual y value</label>
                <input 
                  type="number" 
                  className="data-input" 
                  placeholder="e.g. 72" 
                  value={yValue} 
                  onChange={(e) => setYValue(e.target.value)} 
                />
                <p className="explanation-text" style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                  This is the real observed value of y for your x.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button 
                className="wizard-btn primary" 
                disabled={yValue.trim() === '' || isNaN(parseFloat(yValue))}
                onClick={() => setCurrentScreen('results')}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {currentScreen === 'results' && estimates && (() => {
          const b0Num = parseFloat(estimates.b0);
          const b1Num = parseFloat(estimates.b1);
          const xNum = parseFloat(xValue);
          const yHat = b0Num + b1Num * xNum;
          const yNum = parseFloat(yValue);
          const resid = yNum - yHat;
          
          return (
            <div className="data-section" style={{ maxWidth: '800px', margin: '0 auto' }}>
              
              <div className="skill-card" style={{ marginBottom: '24px', padding: '32px', cursor: 'default' }}>
                <h3 className="explanation-title" style={{ fontSize: '1.25rem', marginBottom: '16px' }}>📈 Predicted Value</h3>
                <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#FF385C', marginBottom: '12px' }}>
                  {yHat.toFixed(4)}
                </div>
                <div style={{ background: '#f7f7f7', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontFamily: 'monospace', fontSize: '1.1rem' }}>
                  ŷ = β̂₀ + β̂₁ × x = {b0Num} + {b1Num} × {xNum} = {yHat.toFixed(4)}
                </div>
                {goal === 'predicted' ? (
                  <p className="explanation-text">
                    When x = {xNum}, the regression model predicts y = {yHat.toFixed(4)}. This means the model expects the outcome to be {yHat.toFixed(4)} for this specific value of x.
                  </p>
                ) : (
                  <p className="explanation-text">
                    When x = {xNum}, the regression model predicts y = {yHat.toFixed(4)}.
                  </p>
                )}
              </div>

              {goal === 'residual' && (
                <div className="skill-card" style={{ marginBottom: '24px', padding: '32px', cursor: 'default' }}>
                  <h3 className="explanation-title" style={{ fontSize: '1.25rem', marginBottom: '16px' }}>📏 Residual</h3>
                  <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#FF385C', marginBottom: '12px' }}>
                    {resid.toFixed(4)}
                  </div>
                  <div style={{ background: '#f7f7f7', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontFamily: 'monospace', fontSize: '1.1rem' }}>
                    û = y − ŷ = {yNum} − {yHat.toFixed(4)} = {resid.toFixed(4)}
                  </div>
                  <p className="explanation-text">
                    The actual value was {resid > 0 ? 'above' : 'below'} the predicted value by {Math.abs(resid).toFixed(4)} units. Use above if û is positive and below if û is negative.
                  </p>
                </div>
              )}

              <div className="explanation-box" style={{ marginBottom: '32px' }}>
                <div className="explanation-section">
                  <h3 className="explanation-title">What do these results mean?</h3>
                  <p className="explanation-text">
                    The predicted value ŷ is what the regression line tells you y should be for a given x. It comes from the formula ŷ = β̂₀ + β̂₁x. The residual û = y − ŷ measures how far the actual y was from the prediction. A positive residual means the actual value was higher than predicted. A negative residual means it was lower. In a perfect model all residuals would be zero.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginBottom: '32px' }}>
                <button 
                  className="wizard-btn primary" 
                  onClick={() => {
                    try {
                      const existing = JSON.parse(localStorage.getItem('econskills-results') || '[]');
                      const newDataStr = goal === 'predicted'
                        ? `Prediction: x=${xNum} → ŷ=${yHat.toFixed(4)}`
                        : `Residual: x=${xNum}, y=${yNum} → û=${resid.toFixed(4)}`;
                      
                      existing.push({
                        skillId: skill.id,
                        skillName: skill.name,
                        data: newDataStr,
                        wizardData: {
                          xVar: 'x',
                          xUnit: 'units',
                          yVar: 'y',
                          yUnit: 'units'
                        },
                        timestamp: new Date().toISOString()
                      });
                      localStorage.setItem('econskills-results', JSON.stringify(existing));
                      setNotification({ message: 'Result saved successfully!', type: 'success' });
                    } catch (err) {
                      setNotification({ message: 'Failed to save result.', type: 'error' });
                    }
                  }}
                >
                  💾 Save Result
                </button>
                <button 
                  className="wizard-btn secondary" 
                  style={{ border: '2px solid #FF385C', color: '#FF385C', background: 'white', padding: '12px 24px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
                  onClick={() => {
                    setGoal(null);
                    setSource(null);
                    setCurrentScreen('goal');
                  }}
                >
                  Start Over
                </button>
              </div>
            </div>
          )
        })()}
        {notification && (
          <Toast 
            message={notification.message} 
            type={notification.type} 
            onExited={() => setNotification(null)} 
          />
        )}
      </div>
    </div>
  )
}
