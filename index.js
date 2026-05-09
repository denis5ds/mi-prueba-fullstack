import 'dotenv/config'
import express from 'express'
import bodyParser from 'body-parser'
import cors from 'cors'
import footprintApi from './footprintApi.js'

const app = express()
app.use(bodyParser.json())
app.use(cors())
app.use(express.static('public'))

// guardo los datos aqui para no tener que llamar la api cada vez
let emissionsData = null
let isLoading = false


// cargo todos los datos al iniciar el servidor
async function loadData() {
  isLoading = true
  const countries = await footprintApi.getCountries()
  const result = []

  for (let i = 0; i < countries.length; i++) {
    const country = countries[i]

    try {
      const data = await footprintApi.getDataForCountry(country.countryCode)

      if (Array.isArray(data)) {
        for (let j = 0; j < data.length; j++) {
          if (data[j].carbon != null) {
            result.push({
              countryCode: country.countryCode,
              countryName: country.shortName,
              year: data[j].year,
              carbon: data[j].carbon
            })
          }
        }
      }
    } catch (error) {
      // si falla un pais lo saltamos y seguimos
    }

    // espero un poco para no sobrecargar la api
    await new Promise(r => setTimeout(r, 300))
  }

  emissionsData = result
  isLoading = false
}

loadData()

// ruta principal del proyecto
app.get('/', async (req, res) => {
  const countries = await footprintApi.getCountries()
  const country = await footprintApi.getDataForCountry(229)

  res.send(`
    <center>
      <h1>Bienvenido a Equilibri!</h1>
      <div style="display: flex; flex-direction: row;">
        <div style="width: 50%; margin-right: 20px;">    
          <h3>Ejemplo de obtención de países en formato JSON (primeros 5 resultados)</h3> 
          <pre style="  
            text-align: left;
            background: #f8f8f8;
            border: 1px solid #efefef;
            border-radius: 6px;
            padding: 2em;"
          >${JSON.stringify(countries?.slice(0, 5), null, 2)}</pre>
        </div>
        <div style="width: 50%;">    
          <h3>Ejemplo de datos de un país en formato JSON (primeros 5 años)</h3>
          <pre style="  
            text-align: left;
            background: #f8f8f8;
            border: 1px solid #efefef;
            border-radius: 6px;
            padding: 2em;"
          >${JSON.stringify(country?.slice(0, 5), null, 2)}</pre>
        </div>
      </div>
    </center>    
  `)
})

// endpoint que devuelve las emisiones por pais y año
app.get('/api/emissions', (req, res) => {
  if (isLoading || emissionsData === null) {
    return res.status(503).json({ message: 'Data is still loading, try again later' })
  }

  res.json(emissionsData)
})

app.listen(5000, () => {
  console.log('app is listening on port 5000')
})

export default app