import React from 'react'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Coins = React.lazy(() => import('./views/coins/Coins'))
const NFTs = React.lazy(() => import('./views/nfts/NFTs'))
const Users = React.lazy(() => import('./views/users/Users'))
const ContactForms = React.lazy(() => import('./views/contact/ContactForms'))
const CoinPurchase = React.lazy(() => import('./views/coins/CoinPurchase'))

const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  { path: '/coins', name: 'Coins', element: Coins },
  { path: '/coin-purchase', name: 'Coin Purchase', element: CoinPurchase },
  { path: '/nfts', name: 'NFTs', element: NFTs },
  { path: '/users', name: 'Users', element: Users },
  { path: '/contact-forms', name: 'Contact Forms', element: ContactForms },
]

export default routes
