import React, { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { dummyResumeData } from '../assets/assets';
import ResumePreview from '../components/ResumePreview';
import Loader from '../components/Loader';
import { ArrowLeftIcon } from 'lucide-react';
import api from '../configs/api';

const Preview = () => {
  const { resumeId } = useParams();
  const [resumeData, setResumeData] = React.useState(null);
  const [isLoading , setIsLoading] = React.useState(true);

  const loadResume = async () => {
    try {
      // backend mounts resume routes at /api/resumes
      const { data } = await api.get('/api/resumes/public/' + resumeId)
      setResumeData(data.resume)
    } catch (error) {
      console.error('loadResume error:', error?.response?.data || error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadResume();

  },[])

  return resumeData ? (
    <div className='bg-slate-100'>
      <div className='max-w-3xl mx-auto py-10'>
        <ResumePreview className="py-4 bg-white" data={resumeData} template={resumeData.template} accentColor={resumeData.accent_color} />
        </div>
    </div>
  ) : (
      
      <div>
        {isLoading ? <Loader /> : (
          <div className='flex flex-col items-center justify-center h-screen'>
            <p className='text-center text-6xl text-slate-400 font-medium '>resume not found</p>
            <a href="/" className='mt-6  bg-green-500 hover:bg-green-600 text-white rounded-full px-6 h-9 m-1 ring-offset-1 ring-1 ring-green-400 flex items-center transition-colors'>
              <ArrowLeftIcon className='mr-2 size-4'/> Go to Home Page
            </a>
          </div>
          )}
      </div>
  )
}

export default Preview
