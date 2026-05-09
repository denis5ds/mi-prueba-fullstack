// variables globales para guardar los datos
let datos = []    // todos los registros que devuelve la api
let porAnio = {}  // los mismos datos pero agrupados por año
let anios = []    // lista de años disponibles ordenados
let indice = 0    // en que año estamos actualmente

// pide los datos a nuestra api y arranca el grafico
async function cargarDatos() {
  let res = await fetch('/api/emissions')

  // si el servidor todavia esta descargando los datos, esperamos y reintentamos
  while (res.status === 503) {
    document.getElementById('loading-text').textContent = 'Todavía cargando datos de la API...'
    await new Promise(r => setTimeout(r, 3000))
    res = await fetch('/api/emissions')
  }

  datos = await res.json()

  // agrupo los datos por año para poder acceder rapido a cada uno
  for (let i = 0; i < datos.length; i++) {
    const item = datos[i]
    if (!porAnio[item.year]) {
      porAnio[item.year] = []
    }
    porAnio[item.year].push(item)
  }

  // ordeno los años de menor a mayor
  anios = Object.keys(porAnio).map(Number).sort((a, b) => a - b)

  // oculto la pantalla de carga y muestro el grafico
  document.getElementById('loading').style.display = 'none'
  document.getElementById('app').style.display = 'flex'

  mostrarAnio(indice)

  // cada 1.5 segundos avanzo al siguiente año
  setInterval(() => {
    indice = (indice + 1) % anios.length
    mostrarAnio(indice)
  }, 1500)
}

// muestra los datos de un año especifico en el grafico
function mostrarAnio(i) {
  const anio = anios[i]
  const datosAnio = porAnio[anio]

  // ordeno los paises de mayor a menor emision y me quedo con los top 10
  const top = [...datosAnio].sort((a, b) => b.carbon - a.carbon).slice(0, 10)
  const maximo = top[0].carbon  // el mayor valor sirve para calcular el ancho de las barras

  // sumo el total mundial del año
  let totalMundial = 0
  for (let k = 0; k < datosAnio.length; k++) {
    totalMundial += datosAnio[k].carbon
  }

  // calculo el tamaño de cada barra segun el espacio disponible en pantalla
  const contenedor = document.getElementById('bars-container')
  const alturaTotal = contenedor.clientHeight
  const alturaBarra = Math.floor((alturaTotal / 10) * 0.75)
  const espacio = Math.floor((alturaTotal / 10) * 0.25)

  // creo o actualizo la barra de cada pais
  for (let j = 0; j < top.length; j++) {
    const pais = top[j]
    const ancho = (pais.carbon / maximo) * 100  // porcentaje del maximo
    const posicion = j * (alturaBarra + espacio)
    const id = 'barra-' + j

    let barra = document.getElementById(id)

    // si la barra no existe la creo
    if (!barra) {
      barra = document.createElement('div')
      barra.className = 'bar-row'
      barra.id = id
      barra.innerHTML = `
        <div class="bar-country"></div>
        <div class="bar-track">
          <div class="bar-fill"></div>
        </div>
        <span class="bar-value"></span>
      `
      contenedor.appendChild(barra)
    }

    // actualizo la posicion y los datos de la barra
    barra.style.top = posicion + 'px'
    barra.style.height = alturaBarra + 'px'
    barra.style.opacity = '1'
    // la barra ocupa un % del ancho total segun cuanto carbono tiene ese pais
    barra.querySelector('.bar-country').textContent = pais.countryName
    barra.querySelector('.bar-fill').style.width = ancho + '%'
    barra.querySelector('.bar-value').textContent = pais.carbon.toFixed(0)
  }

  // actualizo el año y el total en la parte de arriba
  document.getElementById('current-year').textContent = anio
  document.getElementById('world-total').textContent = Math.round(totalMundial).toLocaleString('es')
}

// cuando cambia el tamaño de la ventana redibujamos el grafico
window.addEventListener('resize', () => {
  if (anios.length > 0) mostrarAnio(indice)
})

cargarDatos()
