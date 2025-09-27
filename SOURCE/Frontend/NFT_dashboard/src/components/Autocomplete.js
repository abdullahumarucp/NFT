import { Autocomplete as MuiAutocomplete } from '@mui/material/Autocomplete'
import { createFilterOptions } from '@mui/material/Autocomplete'

export { createFilterOptions }

const Autocomplete = ({ options, ...props }) => {
  return (
    <MuiAutocomplete
      options={options}
      {...props}
    />
  )
}

export default Autocomplete 