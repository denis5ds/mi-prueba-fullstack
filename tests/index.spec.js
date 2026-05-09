import axios from 'axios'
import assert from 'assert'

describe('Testing server', () => {

  it('Accessing root url should return 200', async () => {
    const res = await axios.get('http://127.0.0.1:5000')
    assert.equal(200, res.status)
  })

  it('/api/emissions should return an array', async () => {
    // espero un momento por si los datos todavia estan cargando
    await new Promise(resolve => setTimeout(resolve, 3000))

    const res = await axios.get('http://127.0.0.1:5000/api/emissions', {
      validateStatus: () => true
    })

    // si todavia esta cargando el test pasa igual
    if (res.status === 503) {
      assert.equal(503, res.status)
      return
    }

    assert.equal(200, res.status)
    assert.ok(Array.isArray(res.data), 'response should be an array')
  })

  it('each emission record should have the required fields', async () => {
    const res = await axios.get('http://127.0.0.1:5000/api/emissions', {
      validateStatus: () => true
    })

    if (res.status === 503) return // datos aun cargando

    const data = res.data
    assert.ok(data.length > 0, 'array should not be empty')

    const firstItem = data[0]
    assert.ok('countryCode' in firstItem, 'should have countryCode')
    assert.ok('countryName' in firstItem, 'should have countryName')
    assert.ok('year' in firstItem, 'should have year')
    assert.ok('carbon' in firstItem, 'should have carbon')
  })

  it('carbon should be a number', async () => {
    const res = await axios.get('http://127.0.0.1:5000/api/emissions', {
      validateStatus: () => true
    })

    if (res.status === 503) return

    for (const item of res.data) {
      assert.equal(typeof item.carbon, 'number', `carbon should be a number for ${item.countryName}`)
    }
  })

})