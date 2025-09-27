import React, { useState, useEffect } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCardImage,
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
  CFormTextarea,
  CAlert,
  CBadge,
  CInputGroup,
  CInputGroupText,
  CSpinner,
  CFormSelect,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { 
  cilUser, 
  cilEnvelopeOpen, 
  cilLockLocked, 
  cilWallet, 
  cilImage, 
  cilPencil, 
  cilTrash, 
  cilPlus,
  cilCheckCircle,
  cilXCircle,
  cilMoney
} from '@coreui/icons'
import axios from 'axios'
import { API_URL } from '../../Constants'

const Users = () => {
  const [visible, setVisible] = useState(false)
  const [updateModalVisible, setUpdateModalVisible] = useState(false)
  const [coinsModalVisible, setCoinsModalVisible] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [users, setUsers] = useState([])
  const [coins, setCoins] = useState([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    profileImage: null,
    profileImagePreview: '',
  })
  const [coinData, setCoinData] = useState({
    coinId: '',
    amount: '',
  })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const fetchUsers = async () => {
    try {
      console.log('Fetching users...')
      const response = await axios.get(`${API_URL}/api/v1/user/getallusers`)
      
      console.log('Users fetch response:', response.data)
      
      if (response.data.users) {
        // Transform the users data to match our card format
        const transformedUsers = response.data.users.map(user => ({
          id: user._id,
          username: user.fullname,
          email: user.email,
          profileImage: user.profile ? `${API_URL}/${user.profile}` : 'https://via.placeholder.com/150',
          nftCount: user.nfts.length,
          joinedDate: new Date(user.createdAt).toISOString().split('T')[0],
          coins: user.coins || [] // Add coins array
        }))
        
        setUsers(transformedUsers)
      } else {
        setError('Failed to fetch users')
      }
    } catch (error) {
      console.error('Users fetch error:', error.response?.data || error)
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers
        }
      })
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to fetch users. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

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
    }
  }

  useEffect(() => {
    fetchUsers()
    fetchCoins()
  }, [])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({
        ...prev,
        profileImage: file,
        profileImagePreview: URL.createObjectURL(file)
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const formDataToSend = new FormData()
      formDataToSend.append('fullname', formData.fullname)
      formDataToSend.append('email', formData.email)
      formDataToSend.append('password', formData.password)
      if (formData.profileImage) {
        formDataToSend.append('profile', formData.profileImage)
      }

      console.log('Creating user with data:', {
        fullname: formData.fullname,
        email: formData.email,
        profile: formData.profileImage
      })

      const response = await axios.post(
        `${API_URL}/api/v1/user/signup`,
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      )

      console.log('User creation response:', response.data)
      
      if (response.data.user) {
        // Add the new user to the list
        const newUser = {
          id: response.data.user._id,
          username: response.data.user.fullname,
          email: response.data.user.email,
          profileImage: response.data.user.profile || 'https://via.placeholder.com/150',
          nftCount: response.data.user.nfts.length,
          joinedDate: new Date(response.data.user.createdAt).toISOString().split('T')[0],
          coins: response.data.user.coins || []
        }
        
        setUsers([...users, newUser])
        setVisible(false)
        setFormData({
          fullname: '',
          email: '',
          password: '',
          profileImage: null,
          profileImagePreview: '',
        })
        
        // Show success message
        setSuccess(response.data.message)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError('Failed to create user')
      }
    } catch (error) {
      console.error('User creation error:', error.response?.data || error)
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data,
          headers: error.config?.headers
        }
      })
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to create user. Please try again.')
      }
    }
  }

  const handleUpdate = (user) => {
    setSelectedUser(user)
    setFormData({
      username: user.username,
      email: user.email,
      password: '', // Password field will be empty for updates
      walletAddress: user.walletAddress,
      profileImage: null,
      profileImagePreview: user.profileImage,
      bio: user.bio,
    })
    setUpdateModalVisible(true)
  }

  const handleUpdateSubmit = (e) => {
    e.preventDefault()
    const updatedUsers = users.map(user => {
      if (user.id === selectedUser.id) {
        return {
          ...user,
          ...formData,
          profileImage: formData.profileImagePreview || user.profileImage,
        }
      }
      return user
    })
    setUsers(updatedUsers)
    setUpdateModalVisible(false)
    setSelectedUser(null)
  }

  const handleDelete = async (userId) => {
    try {
      console.log('Deleting user with ID:', userId)
      const response = await axios.delete(`${API_URL}/api/v1/user/deleteuser/${userId}`)
      
      console.log('User deletion response:', response.data)
      
      if (response.data) {
        // Remove the user from the list
        setUsers(users.filter(user => user.id !== userId))
        setSuccess('User deleted successfully')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError('Failed to delete user')
      }
    } catch (error) {
      console.error('User deletion error:', error.response?.data || error)
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers
        }
      })
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else if (error.response?.data?.error) {
        setError(error.response.data.error)
      } else {
        setError('Failed to delete user. Please try again.')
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

  const handleAddCoins = (user) => {
    setSelectedUser(user)
    setCoinData({
      coinId: '',
      amount: '',
    })
    setCoinsModalVisible(true)
  }

  const handleAddCoinsSubmit = async (e) => {
    e.preventDefault()
    try {
      if (!selectedUser || !selectedUser.id) {
        setError('No user selected')
        return
      }

      // Get token from localStorage
      const token = localStorage.getItem('token')
      if (!token) {
        setError('Please login to add coins')
        return
      }

      console.log('Adding coins for user:', selectedUser.id)
      const response = await axios.post(
        `${API_URL}/api/v1/user/addcoins`,
        {
          userId: selectedUser.id,
          coinId: coinData.coinId,
          amount: parseInt(coinData.amount)
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          withCredentials: true
        }
      )

      if (response.data) {
        setSuccess(response.data.message)
        setTimeout(() => setSuccess(''), 3000)
        setCoinsModalVisible(false)
        setCoinData({ coinId: '', amount: '' })
        // Refresh users to get updated coin data
        fetchUsers()
      } else {
        setError('Failed to add coins')
      }
    } catch (error) {
      console.error('Add coins error:', error.response?.data || error)
      if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else {
        setError('Failed to add coins. Please try again.')
      }
    }
  }

  const handleCoinDataChange = (e) => {
    const { name, value } = e.target
    setCoinData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <>
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <h2 className="mb-0">Users</h2>
        <CButton color="primary" onClick={() => setVisible(true)}>
          <CIcon icon={cilPlus} className="me-2" />
          Add New User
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
          {users.map((user) => (
            <CCol key={user.id} xs={12} sm={6} lg={4}>
              <CCard className="mb-4 h-100">
                <CCardBody className="d-flex flex-column">
                  <div className="text-center mb-3">
                    <img 
                      src={user.profileImage} 
                      alt={user.username}
                      style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '50%', marginBottom: '1rem' }}
                    />
                    <h4 className="mb-1">{user.username}</h4>
                  </div>

                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted">Email:</span>
                      <span className="fw-bold">{user.email}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted">NFTs:</span>
                      <span className="fw-bold">{user.nftCount}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted">Joined:</span>
                      <span className="fw-bold">{user.joinedDate}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted">Coins:</span>
                      <div>
                        {user.coins && user.coins.length > 0 ? (
                          user.coins.map((coin, index) => {
                            const coinInfo = coins.find(c => c._id === coin.coinId)
                            return (
                              <span key={index} className="badge bg-success me-1">
                                {coin.amount} {coinInfo?.currency || 'Unknown'}
                              </span>
                            )
                          })
                        ) : (
                          <span className="text-muted">No coins</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex gap-2 mt-auto">
                    <CButton 
                      color="primary" 
                      onClick={() => handleUpdate(user)}
                      className="flex-grow-1"
                    >
                      <CIcon icon={cilPencil} className="me-2" />
                      Update
                    </CButton>
                    <CButton 
                      color="success" 
                      onClick={() => handleAddCoins(user)}
                      className="flex-grow-1"
                    >
                      <CIcon icon={cilMoney} className="me-2" />
                      Add Coins
                    </CButton>
                    <CButton 
                      color="danger" 
                      onClick={() => handleDelete(user.id)}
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

      {/* Add User Modal */}
      <CModal visible={visible} onClose={() => setVisible(false)} size="lg">
        <CModalHeader onClose={() => setVisible(false)}>
          <CModalTitle>Add New User</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm onSubmit={handleSubmit} className="needs-validation" noValidate>
            <div className="row">
              <div className="col-md-6 mb-3">
                <CFormLabel>Profile Image</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilImage} />
                  </CInputGroupText>
                  <CFormInput
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    required
                  />
                </CInputGroup>
                {formData.profileImagePreview && (
                  <div className="mt-2">
                    <img 
                      src={formData.profileImagePreview} 
                      alt="Preview" 
                      style={{ maxWidth: '150px', maxHeight: '150px', objectFit: 'cover', borderRadius: '50%' }}
                    />
                  </div>
                )}
              </div>

              <div className="col-md-6 mb-3">
                <CFormLabel>Full Name</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilUser} />
                  </CInputGroupText>
                  <CFormInput
                    type="text"
                    name="fullname"
                    value={formData.fullname}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </CInputGroup>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <CFormLabel>Email</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilEnvelopeOpen} />
                  </CInputGroupText>
                  <CFormInput
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                    required
                  />
                </CInputGroup>
              </div>

              <div className="col-md-6 mb-3">
                <CFormLabel>Password</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilLockLocked} />
                  </CInputGroupText>
                  <CFormInput
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    required
                  />
                </CInputGroup>
              </div>
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleSubmit}>
            <CIcon icon={cilPlus} className="me-2" />
            Add User
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Update User Modal */}
      <CModal visible={updateModalVisible} onClose={() => setUpdateModalVisible(false)} size="lg">
        <CModalHeader onClose={() => setUpdateModalVisible(false)}>
          <CModalTitle>Update User</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm onSubmit={handleUpdateSubmit} className="needs-validation" noValidate>
            <div className="row">
              <div className="col-md-6 mb-3">
                <CFormLabel>Profile Image</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilImage} />
                  </CInputGroupText>
                  <CFormInput
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </CInputGroup>
                {formData.profileImagePreview && (
                  <div className="mt-2">
                    <img 
                      src={formData.profileImagePreview} 
                      alt="Preview" 
                      style={{ maxWidth: '150px', maxHeight: '150px', objectFit: 'cover', borderRadius: '50%' }}
                    />
                  </div>
                )}
              </div>

              <div className="col-md-6 mb-3">
                <CFormLabel>Username</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilUser} />
                  </CInputGroupText>
                  <CFormInput
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter username"
                    required
                  />
                </CInputGroup>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <CFormLabel>Email</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilEnvelopeOpen} />
                  </CInputGroupText>
                  <CFormInput
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                    required
                  />
                </CInputGroup>
              </div>

              <div className="col-md-6 mb-3">
                <CFormLabel>Password (Leave blank to keep current)</CFormLabel>
                <CInputGroup>
                  <CInputGroupText>
                    <CIcon icon={cilLockLocked} />
                  </CInputGroupText>
                  <CFormInput
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter new password"
                  />
                </CInputGroup>
              </div>
            </div>

            <div className="mb-3">
              <CFormLabel>Wallet Address</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilWallet} />
                </CInputGroupText>
                <CFormInput
                  type="text"
                  name="walletAddress"
                  value={formData.walletAddress}
                  onChange={handleChange}
                  placeholder="Enter wallet address"
                  required
                />
              </CInputGroup>
            </div>

            <div className="mb-3">
              <CFormLabel>Bio</CFormLabel>
              <CFormTextarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Enter user bio"
                rows="3"
                required
              />
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setUpdateModalVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleUpdateSubmit}>
            <CIcon icon={cilPencil} className="me-2" />
            Update User
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Add Coins Modal */}
      <CModal visible={coinsModalVisible} onClose={() => setCoinsModalVisible(false)}>
        <CModalHeader onClose={() => setCoinsModalVisible(false)}>
          <CModalTitle>Add Coins to User</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {selectedUser && (
            <div className="mb-4">
              <h5>Adding coins for: {selectedUser.username}</h5>
            </div>
          )}
          <CForm onSubmit={handleAddCoinsSubmit}>
            <div className="mb-3">
              <CFormLabel>Select Coin</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilMoney} />
                </CInputGroupText>
                <CFormSelect
                  name="coinId"
                  value={coinData.coinId}
                  onChange={handleCoinDataChange}
                  required
                >
                  <option value="">Select a coin</option>
                  {coins.map((coin) => (
                    <option key={coin._id} value={coin._id}>
                      {coin.name} - {coin.currency} (Rate: ${coin.rate[coin.rate.length - 1].rate})
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </div>
            <div className="mb-3">
              <CFormLabel>Amount of Coins</CFormLabel>
              <CInputGroup>
                <CInputGroupText>
                  <CIcon icon={cilMoney} />
                </CInputGroupText>
                <CFormInput
                  type="number"
                  name="amount"
                  value={coinData.amount}
                  onChange={handleCoinDataChange}
                  placeholder="Enter amount of coins"
                  min="1"
                  required
                />
              </CInputGroup>
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setCoinsModalVisible(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleAddCoinsSubmit}>
            <CIcon icon={cilMoney} className="me-2" />
            Add Coins
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default Users 