import React from 'react';
import { useParams } from 'react-router-dom';

const TopicDetail = () => {
  const { id } = useParams();

  return (
    <div className="container py-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Topic Detail</h1>
        <p className="text-gray-600">Topic ID: {id}</p>
        <p className="text-sm text-gray-500 mt-4">This page is under construction.</p>
      </div>
    </div>
  );
};

export default TopicDetail;