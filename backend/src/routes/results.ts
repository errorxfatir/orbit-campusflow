import { Router } from 'express'
import { computeResults } from '../lib/academics.js'
import { requireAuth } from '../lib/auth.js'

const router = Router()
router.use(requireAuth)

/** Own published results only: the student id comes from the session, never the query. */
router.get('/my', async (req, res) => {
  const results = await computeResults(req.user!.id)
  res.json(results)
})

router.get('/cgpa', async (req, res) => {
  const results = await computeResults(req.user!.id)
  res.json({
    cgpa: results.cgpa,
    totalCredits: results.totalCredits,
    semesters: results.semesters.map((semester) => ({
      semester: semester.semester,
      gpa: semester.gpa,
      credits: semester.credits,
      runningCgpa: semester.runningCgpa,
    })),
    publishedResults: results.publishedResults,
    scale: results.scale,
  })
})

export default router
