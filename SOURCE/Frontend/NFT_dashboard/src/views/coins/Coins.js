import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CForm,
  CFormLabel,
  CFormInput,
  CAlert,
  CInputGroup,
  CInputGroupText,
  CFormSelect,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { 
  cilPlus, 
  cilPencil, 
  cilTrash,
  cilMoney,
  cilChartLine,
  cilClock,
  cilImage
} from '@coreui/icons'
import axios from 'axios'
import { API_URL } from '../../Constants'

const Coins = () => {
  const [visible, setVisible] = useState(false)
  const [updateModalVisible, setUpdateModalVisible] = useState(false)
  const [selectedCoin, setSelectedCoin] = useState(null)
  const [coins, setCoins] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    rate: '',
    currency: '',
    symbol: null,
    symbolPreview: '',
  })

  const currencies = [
    { value: 'ETH', label: 'Ethereum (ETH)' },
    { value: 'BTC', label: 'Bitcoin (BTC)' },
    { value: 'USDT', label: 'Tether (USDT)' },
  ]

  const fetchCoins = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/v1/coins/getallcoins`)
      if (response.data.statuscode === 200) {
        setCoins(response.data.data)
      } else {
        setError('Failed to fetch coins')
      }
    } catch (error) {
      console.error('Error fetching coins:', error)
      setError('Failed to fetch coins')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCoins()
  }, [])

  const handleSymbolChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({
        ...prev,
        symbol: file,
        symbolPreview: URL.createObjectURL(file)
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('Please login to create a coin')
        return
      }

      const formDataToSend = new FormData()
      formDataToSend.append('name', formData.name)
      formDataToSend.append('rate', formData.rate)
      formDataToSend.append('currency', formData.currency)
      if (formData.symbol) {
        formDataToSend.append('image', formData.symbol)
      }

      // Log the actual FormData contents
      for (let pair of formDataToSend.entries()) {
        console.log(pair[0] + ': ' + pair[1])
      }

      const response = await axios.post(
        `${API_URL}/api/v1/coins/createcoin`,
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        }
      )

      console.log('API Response:', response.data)

      if (response.data.statuscode === 201) {
        setCoins([...coins, response.data.data])
        setVisible(false)
        setFormData({
          name: '',
          rate: '',
          currency: '',
          symbol: null,
          symbolPreview: '',
        })
        setSuccess(response.data.message)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.data.message || 'Failed to create coin')
      }
    } catch (error) {
      console.error('Error creating coin:', error)
      console.error('Error response:', error.response?.data)
      console.error('Error status:', error.response?.status)
      console.error('Error headers:', error.response?.headers)
      
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to create coin. Please check the console for details.')
      }
    }
  }

  const handleUpdate = (coin) => {
    setSelectedCoin(coin)
    setFormData({
      name: coin.name,
      rate: coin.rate[coin.rate.length - 1].rate,
      currency: coin.currency,
      symbol: null,
      symbolPreview: `${API_URL}/${coin.symbol}`,
    })
    setUpdateModalVisible(true)
  }

  const handleUpdateSubmit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('Please login to update a coin')
        return
      }

      const formDataToSend = new FormData()
      formDataToSend.append('name', formData.name)
      formDataToSend.append('rate', formData.rate)
      formDataToSend.append('currency', formData.currency)
      if (formData.symbol) {
        formDataToSend.append('image', formData.symbol)
      }

      // Log the actual FormData contents
      for (let pair of formDataToSend.entries()) {
        console.log(pair[0] + ': ' + pair[1])
      }

      const response = await axios.put(
        `${API_URL}/api/v1/coins/updatecoin/${selectedCoin._id}`,
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        }
      )

      console.log('Update response:', response.data)

      if (response.data.statuscode === 200) {
        setCoins(coins.map(coin => 
          coin._id === selectedCoin._id ? response.data.data : coin
        ))
        setUpdateModalVisible(false)
        setSelectedCoin(null)
        setSuccess(response.data.message)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.data.message || 'Failed to update coin')
      }
    } catch (error) {
      console.error('Error updating coin:', error)
      console.error('Error response:', error.response?.data)
      console.error('Error status:', error.response?.status)
      
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to update coin. Please check the console for details.')
      }
    }
  }

  const handleDelete = async (coinId) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('Please login to delete a coin')
        return
      }

      const response = await axios.delete(
        `${API_URL}/api/v1/coins/deletecoin/${coinId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      console.log('Delete response:', response.data)

      if (response.data.statuscode === 200) {
        setCoins(coins.filter(coin => coin._id !== coinId))
        setSuccess(response.data.message)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.data.message || 'Failed to delete coin')
      }
    } catch (error) {
      console.error('Error deleting coin:', error)
      console.error('Error response:', error.response?.data)
      console.error('Error status:', error.response?.status)
      
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to delete coin. Please check the console for details.')
      }
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <>
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <h2 className="mb-0">Cryptocurrencies</h2>
        <CButton color="primary" onClick={() => setVisible(true)}>
          <CIcon icon={cilPlus} className="me-2" />
          Launch New Coin
        </CButton>
      </div>

      {success && (
        <CAlert color="success" className="mb-3">
          {success}
        </CAlert>
      )}
      {error && (
        <CAlert color="danger" className="mb-3">
          {error}
        </CAlert>
      )}

      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
          <CSpinner />
        </div>
      ) : (
        <CRow>
          {coins.map((coin) => (
            <CCol key={coin._id} xs={12} sm={6} lg={4}>
              <CCard className="mb-4 h-100">
                <CCardBody className="d-flex flex-column">
                  <div className="text-center mb-3">
                    <div className="d-flex align-items-center justify-content-center mb-2">
                      <img 
                        src={`${API_URL}/${coin.symbol}`}
                        alt={`${coin.name} symbol`}
                        style={{ width: '50px', height: '50px', objectFit: 'contain', marginRight: '10px' }}
                      />
                      <h4 className="mb-0">{coin.name}</h4>
                    </div>
                    <div className="d-flex flex-column align-items-center">
                      <span className="text-muted mb-1">Current Rate</span>
                      <div className="d-flex flex-column align-items-center">
                        <span className="h4 mb-2 text-primary">{coin.currency}</span>
                        <span className="h2 mb-0">${coin.rate[coin.rate.length - 1].rate}</span>
                      </div>
                    </div>
                    <div className="d-flex justify-content-center align-items-center gap-2 text-muted mt-2">
                      <CIcon icon={cilClock} className="me-1" />
                      <small>Last updated: {new Date(coin.updatedAt).toLocaleString()}</small>
                    </div>
                  </div>

                  <div className="d-flex gap-2 mt-auto">
                    <CButton 
                      color="primary" 
                      onClick={() => handleUpdate(coin)}
                      className="flex-grow-1"
                    >
                      <CIcon icon={cilPencil} className="me-2" />
                      Update Rate
                    </CButton>
                    <CButton 
                      color="danger" 
                      onClick={() => handleDelete(coin._id)}
                      className="flex-grow-1"
                    >
                      <CIcon icon={cilTrash} className="me-2" />
                      Delete
                    </CButton>
                  </div>
                </CCardBody>
              </CCard>
            </CCol>
          ))}
        </CRow>
      )}

      {/* Add Coin Modal */}
      <CModal visible={visible} onClose={() => setVisible(false)}>
        <CModalHeader onClose={() => setVisible(false)}>
          <CModalTitle>Launch New Coin</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm onSubmit={handleSubmit} className="needs-validation" noValidate>
            <div className="mb-3">
              <CFormLabel>Coin Name</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilMoney} />
                </CInputGroupText>
                <CFormInput
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter coin name"
                  required
                />
              </CInputGroup>
            </div>

            <div className="mb-3">
              <CFormLabel>Currency</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilMoney} />
                </CInputGroupText>
                <CFormSelect
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select currency</option>
                  {currencies.map(currency => (
                    <option key={currency.value} value={currency.value}>
                      {currency.label}
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </div>

            <div className="mb-3">
              <CFormLabel>Rate</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilChartLine} />
                </CInputGroupText>
                <CFormInput
                  type="number"
                  name="rate"
                  value={formData.rate}
                  onChange={handleChange}
                  placeholder="Enter rate"
                  min="0"
                  step="0.01"
                  required
                />
              </CInputGroup>
            </div>

            <div className="mb-3">
              <CFormLabel>Currency Image</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilImage} />
                </CInputGroupText>
                <CFormInput
                  type="file"
                  accept="image/*"
                  onChange={handleSymbolChange}
                  required
                />
              </CInputGroup>
              {formData.symbolPreview && (
                <div className="mt-2">
                  <img 
                    src={formData.symbolPreview} 
                    alt="Symbol Preview" 
                    style={{ maxWidth: '100px', maxHeight: '100px', objectFit: 'contain' }}
                  />
                </div>
              )}
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleSubmit}>
            <CIcon icon={cilPlus} className="me-2" />
            Launch Coin
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Update Coin Modal */}
      <CModal visible={updateModalVisible} onClose={() => setUpdateModalVisible(false)}>
        <CModalHeader onClose={() => setUpdateModalVisible(false)}>
          <CModalTitle>Update Coin</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm onSubmit={handleUpdateSubmit} className="needs-validation" noValidate>
            <div className="mb-3">
              <CFormLabel>Coin Name</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilMoney} />
                </CInputGroupText>
                <CFormInput
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter coin name"
                  required
                />
              </CInputGroup>
            </div>

            <div className="mb-3">
              <CFormLabel>Currency</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilMoney} />
                </CInputGroupText>
                <CFormSelect
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select currency</option>
                  {currencies.map(currency => (
                    <option key={currency.value} value={currency.value}>
                      {currency.label}
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </div>

            <div className="mb-3">
              <CFormLabel>Rate</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilChartLine} />
                </CInputGroupText>
                <CFormInput
                  type="number"
                  name="rate"
                  value={formData.rate}
                  onChange={handleChange}
                  placeholder="Enter rate"
                  min="0"
                  step="0.01"
                  required
                />
              </CInputGroup>
            </div>

            <div className="mb-3">
              <CFormLabel>Currency Image</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilImage} />
                </CInputGroupText>
                <CFormInput
                  type="file"
                  accept="image/*"
                  onChange={handleSymbolChange}
                />
              </CInputGroup>
              {formData.symbolPreview && (
                <div className="mt-2">
                  <img 
                    src={formData.symbolPreview} 
                    alt="Symbol Preview" 
                    style={{ maxWidth: '100px', maxHeight: '100px', objectFit: 'contain' }}
                  />
                </div>
              )}
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setUpdateModalVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleUpdateSubmit}>
            <CIcon icon={cilPencil} className="me-2" />
            Update Coin
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default Coins 