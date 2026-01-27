let MetaApi = require('metaapi.cloud-sdk').default

let token =
	process.env.TOKEN ||
	'eyJhbGciOiJSUzUxMiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiJhZDQ2MjYwZjYxNDcxOTU5MjBiMjU0YTZiOGM4NWQ5YyIsImFjY2Vzc1J1bGVzIjpbeyJpZCI6InRyYWRpbmctYWNjb3VudC1tYW5hZ2VtZW50LWFwaSIsIm1ldGhvZHMiOlsidHJhZGluZy1hY2NvdW50LW1hbmFnZW1lbnQtYXBpOnJlc3Q6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbImFjY291bnQ6JFVTRVJfSUQkOmE2Y2ZmN2I4LTg1NzgtNGY3MC1iNDU2LTMyODA4ODM3ZjcyMSJdfSx7ImlkIjoibWV0YWFwaS1yZXN0LWFwaSIsIm1ldGhvZHMiOlsibWV0YWFwaS1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciIsIndyaXRlciJdLCJyZXNvdXJjZXMiOlsiYWNjb3VudDokVVNFUl9JRCQ6YTZjZmY3YjgtODU3OC00ZjcwLWI0NTYtMzI4MDg4MzdmNzIxIl19LHsiaWQiOiJtZXRhYXBpLXJwYy1hcGkiLCJtZXRob2RzIjpbIm1ldGFhcGktYXBpOndzOnB1YmxpYzoqOioiXSwicm9sZXMiOlsicmVhZGVyIiwid3JpdGVyIl0sInJlc291cmNlcyI6WyJhY2NvdW50OiRVU0VSX0lEJDphNmNmZjdiOC04NTc4LTRmNzAtYjQ1Ni0zMjgwODgzN2Y3MjEiXX0seyJpZCI6Im1ldGFhcGktcmVhbC10aW1lLXN0cmVhbWluZy1hcGkiLCJtZXRob2RzIjpbIm1ldGFhcGktYXBpOndzOnB1YmxpYzoqOioiXSwicm9sZXMiOlsicmVhZGVyIiwid3JpdGVyIl0sInJlc291cmNlcyI6WyJhY2NvdW50OiRVU0VSX0lEJDphNmNmZjdiOC04NTc4LTRmNzAtYjQ1Ni0zMjgwODgzN2Y3MjEiXX0seyJpZCI6Im1ldGFzdGF0cy1hcGkiLCJtZXRob2RzIjpbIm1ldGFzdGF0cy1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciJdLCJyZXNvdXJjZXMiOlsiYWNjb3VudDokVVNFUl9JRCQ6YTZjZmY3YjgtODU3OC00ZjcwLWI0NTYtMzI4MDg4MzdmNzIxIl19LHsiaWQiOiJyaXNrLW1hbmFnZW1lbnQtYXBpIiwibWV0aG9kcyI6WyJyaXNrLW1hbmFnZW1lbnQtYXBpOnJlc3Q6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbImFjY291bnQ6JFVTRVJfSUQkOmE2Y2ZmN2I4LTg1NzgtNGY3MC1iNDU2LTMyODA4ODM3ZjcyMSJdfSx7ImlkIjoibWV0YWFwaS1yZWFsLXRpbWUtc3RyZWFtaW5nLWFwaSIsIm1ldGhvZHMiOlsibWV0YWFwaS1hcGk6d3M6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbImFjY291bnQ6JFVTRVJfSUQkOmE2Y2ZmN2I4LTg1NzgtNGY3MC1iNDU2LTMyODA4ODM3ZjcyMSJdfSx7ImlkIjoiY29weWZhY3RvcnktYXBpIiwibWV0aG9kcyI6WyJjb3B5ZmFjdG9yeS1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciIsIndyaXRlciJdLCJyZXNvdXJjZXMiOlsiYWNjb3VudDokVVNFUl9JRCQ6YTZjZmY3YjgtODU3OC00ZjcwLWI0NTYtMzI4MDg4MzdmNzIxIl19XSwiaWdub3JlUmF0ZUxpbWl0cyI6ZmFsc2UsInRva2VuSWQiOiIyMDIxMDIxMyIsImltcGVyc29uYXRlZCI6ZmFsc2UsInJlYWxVc2VySWQiOiJhZDQ2MjYwZjYxNDcxOTU5MjBiMjU0YTZiOGM4NWQ5YyIsImlhdCI6MTc2OTQxNzYwOCwiZXhwIjoxNzcyMDA5NjA4fQ.GmyS90cmYzbjHOGF9FT2ko8lmklD5HMQQu4BhTqkng77DYPMV0ohNLXuzgxyL9PqdKlmWe5_2XKaXF9R4CaxYSNQGwkAbIs95LSZbX_SN7jVUn2amB95mf9UnxG-RxSiwnqwU3RZ7DlwXb0BAXLvRjCd_l0eyhJOS8NuRqksX4I8CNwNe1sQchxG3uegDMlYm0jU-CThFLlV7REhNgoOzpozODRMXjKjgfa0hutHhjL6lgCCU-0Ge-30Rm2-3z4HJolmlB9KQ8owjwkMYTOJwfdlMrFhIHx9ase8Eigi4jxrnQWAM4lFwqLPSCNIqIeyUcDLlyYCsphryIU7CnFZtsOBE1RtbS6ET-sVjNeR8CZVKJRxmHeL9NAwxxFL_frXIEEvz4FG2qheJwcKQSYfOwPbRWcBj5HgFJDtdpP1L6HCbCjLSOMq_79MstQGY7gtbSqaSlYGw2SYOJQhJ69u_-0--1mZNnoP5A4sdtLDXG_7AYsWkHH8QRBCiPm0cRDEGoUEPQvPmR98pOZ8eJE5otUV23F7B7lj2gul31Kq_4UbF2pLC7RlObipyrjydeexsqDRPOMsDpI21uwyOda4PcMPFrqZAByv_SzWnJR_ea0vNrDzQX9sAhhfZlzrmhhQqh8JrCxepiE2xX0OXyYa9un20wFB5ExD4Qu3MZITgSM'
let accountId = process.env.ACCOUNT_ID || 'a6cff7b8-8578-4f70-b456-32808837f721'

const api = new MetaApi(token)

async function testMetaApiSynchronization() {
	try {
		const account = await api.metatraderAccountApi.getAccount(accountId)
		const initialState = account.state
		const deployedStates = ['DEPLOYING', 'DEPLOYED']

		if (!deployedStates.includes(initialState)) {
			// wait until account is deployed and connected to broker
			console.log('Deploying account')
			await account.deploy()
		}

		console.log(
			'Waiting for API server to connect to broker (may take couple of minutes)'
		)
		await account.waitConnected()

		// connect to MetaApi API
		let connection = account.getRPCConnection()
		await connection.connect()

		// wait until terminal state synchronized to the local state
		console.log(
			'Waiting for SDK to synchronize to terminal state (may take some time depending on your history size)'
		)
		await connection.waitSynchronized()

		// invoke RPC API (replace ticket numbers with actual ticket numbers which exist in your MT account)
		console.log('Testing MetaAPI RPC API')
		console.log(
			'account information:',
			await connection.getAccountInformation()
		)
		console.log('positions:', await connection.getPositions())
		//console.log(await connection.getPosition('1234567'));
		console.log('open orders:', await connection.getOrders())
		//console.log(await connection.getOrder('1234567'));
		console.log(
			'history orders by ticket:',
			await connection.getHistoryOrdersByTicket('1234567')
		)
		console.log(
			'history orders by position:',
			await connection.getHistoryOrdersByPosition('1234567')
		)
		console.log(
			'history orders (~last 3 months):',
			await connection.getHistoryOrdersByTimeRange(
				new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
				new Date()
			)
		)
		console.log(
			'history deals by ticket:',
			await connection.getDealsByTicket('1234567')
		)
		console.log(
			'history deals by position:',
			await connection.getDealsByPosition('1234567')
		)
		console.log(
			'history deals (~last 3 months):',
			await connection.getDealsByTimeRange(
				new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
				new Date()
			)
		)
		console.log('server time', await connection.getServerTime())

		// calculate margin required for trade
		console.log(
			'margin required for trade',
			await connection.calculateMargin({
				symbol: 'GBPUSD',
				type: 'ORDER_TYPE_BUY',
				volume: 0.1,
				openPrice: 1.1,
			})
		)

		// trade
		console.log('Submitting pending order')
		try {
			let result = await connection.createLimitBuyOrder(
				'GBPUSD',
				0.07,
				1.0,
				0.9,
				2.0,
				{
					comment: 'comm',
					clientId: 'TE_GBPUSD_7hyINWqAlE',
					expiration: {
						type: 'ORDER_TIME_SPECIFIED',
						time: new Date(Date.now() + 24 * 60 * 60 * 1000),
					},
				}
			)
			console.log('Trade successful, result code is ' + result.stringCode)
		} catch (err) {
			console.log('Trade failed with result code ' + err.stringCode)
		}

		if (!deployedStates.includes(initialState)) {
			// undeploy account if it was undeployed
			console.log('Undeploying account')
			await connection.close()
			await account.undeploy()
		}
	} catch (err) {
		console.error(err)
	}
	process.exit()
}

testMetaApiSynchronization()
