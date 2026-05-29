'use client'

import { useEffect, useState } from 'react'
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  ResponsiveContainer,
} from 'recharts'

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042']

type Transaction = {
  id?: string
  type: 'income' | 'expense'
  amount: number
  category: string
  note: string
  date: string
}

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([])

  const [form, setForm] = useState<Transaction>({
    type: 'expense',
    amount: 0,
    category: '',
    note: '',
    date: '',
  })

  useEffect(() => {
    const q = query(collection(db, 'transactions'), orderBy('date', 'desc'))

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Transaction[]

      setTransactions(data)
    })

    return () => unsub()
  }, [])

  const addTransaction = async () => {
    if (!form.category || !form.amount) return

    await addDoc(collection(db, 'transactions'), form)

    setForm({
      type: 'expense',
      amount: 0,
      category: '',
      note: '',
      date: '',
    })
  }

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, cur) => acc + Number(cur.amount), 0)

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, cur) => acc + Number(cur.amount), 0)

  const balance = totalIncome - totalExpense

  const categoryData = Object.values(
    transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc: any, curr) => {
        if (!acc[curr.category]) {
          acc[curr.category] = {
            name: curr.category,
            value: 0,
          }
        }

        acc[curr.category].value += Number(curr.amount)

        return acc
      }, {})
  )

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-center">
          Family Finance Tracker
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl shadow">
            <p className="text-gray-500">Income</p>
            <h2 className="text-2xl font-bold">
              Rp {totalIncome.toLocaleString()}
            </h2>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow">
            <p className="text-gray-500">Expense</p>
            <h2 className="text-2xl font-bold">
              Rp {totalExpense.toLocaleString()}
            </h2>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow">
            <p className="text-gray-500">Balance</p>
            <h2 className="text-2xl font-bold">
              Rp {balance.toLocaleString()}
            </h2>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow space-y-4">
          <h2 className="text-xl font-semibold">Tambah Transaksi</h2>

          <select
            className="w-full border p-3 rounded-xl"
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value as any })
            }
          >
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>

          <input
            type="number"
            placeholder="Nominal"
            className="w-full border p-3 rounded-xl"
            value={form.amount}
            onChange={(e) =>
              setForm({ ...form, amount: Number(e.target.value) })
            }
          />

          <input
            type="text"
            placeholder="Kategori"
            className="w-full border p-3 rounded-xl"
            value={form.category}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value })
            }
          />

          <input
            type="text"
            placeholder="Catatan"
            className="w-full border p-3 rounded-xl"
            value={form.note}
            onChange={(e) =>
              setForm({ ...form, note: e.target.value })
            }
          />

          <input
            type="date"
            className="w-full border p-3 rounded-xl"
            value={form.date}
            onChange={(e) =>
              setForm({ ...form, date: e.target.value })
            }
          />

          <button
            onClick={addTransaction}
            className="bg-black text-white px-5 py-3 rounded-xl w-full"
          >
            Simpan
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-4">
            Pengeluaran per Kategori
          </h2>

          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  {categoryData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </main>
  )
}