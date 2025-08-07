'use client'
import React, { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import ml5 from "ml5"

// 动态加载 p5.js，确保不在 SSR 阶段执行
const ml5 = typeof window !== 'undefined' ? require('ml5') : null

const imgSize = 64

interface Box {
    x: number
    y: number
    width: number
    height: number
    label?: string
}

const FaceTrainer: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const [inputLabel, setInputLabel] = useState('')
    const [boxes, setBoxes] = useState<Box[]>([])
    const classifierRef = useRef<any>(null)
    const faceapiRef = useRef<any>(null)
    const trainedRef = useRef(false)
    const requestRef = useRef<number>()

    // Initialize once
    useEffect(() => {
        const setup = async () => {
            // Set up video stream
            const video = document.createElement('video')
            video.width = 640
            video.height = 520
            video.autoplay = true
            videoRef.current = video

            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true })
                video.srcObject = stream
            } catch (err) {
                console.error('Error accessing webcam', err)
            }

            // Setup ml5 faceApi
            const faceapi = ml5.faceApi(video, {
                withLandmarks: true,
                withDescriptors: false,
            }, () => {
                console.log('Face API loaded')
                detectFace()
            })
            faceapiRef.current = faceapi

            // Initialize classifier
            classifierRef.current = ml5.neuralNetwork({
                inputs: [imgSize, imgSize, 4],
                task: 'imageClassification',
                debug: true,
            })

            drawLoop()
        }

        setup()

        return () => cancelAnimationFrame(requestRef.current!)
    }, [])

    const drawLoop = () => {
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        const video = videoRef.current

        if (canvas && ctx && video) {
            ctx.drawImage(video, 0, 0, 640, 520)
            boxes.forEach((box) => {
                ctx.strokeStyle = 'rgb(161, 95, 251)'
                ctx.lineWidth = 4
                ctx.strokeRect(box.x, box.y, box.width, box.height)

                if (box.label) {
                    ctx.fillStyle = 'rgb(161, 95, 251)'
                    ctx.fillRect(box.x, box.y + box.height, 100, 25)

                    ctx.fillStyle = 'white'
                    ctx.font = '18px sans-serif'
                    ctx.fillText(box.label, box.x + 10, box.y + box.height + 20)
                }
            })
        }

        requestRef.current = requestAnimationFrame(drawLoop)
    }

    const detectFace = () => {
        faceapiRef.current?.detect((err: any, results: any[]) => {
            if (err) return console.error(err)

            const newBoxes = results?.map((res: any) => {
                const b = res.alignedRect._box
                return { x: b._x, y: b._y, width: b._width, height: b._height }
            }) || []

            setBoxes(newBoxes)

            if (trainedRef.current) {
                newBoxes.forEach((box) => classifyFace(box))
            }

            detectFace()
        })
    }

    const classifyFace = (box: Box) => {
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (!ctx) return

        const imgData = ctx.getImageData(box.x, box.y, box.width, box.height)
        const tempCanvas = document.createElement('canvas')
        const tempCtx = tempCanvas.getContext('2d')!
        tempCanvas.width = imgSize
        tempCanvas.height = imgSize
        tempCtx.putImageData(imgData, 0, 0)
        const image = tempCanvas

        classifierRef.current.classify({ image }, (err: any, results: any[]) => {
            if (err) return console.error(err)

            const label = results[0]?.label || ''
            box.label = label
            setBoxes((prev) =>
                prev.map((b) => (b.x === box.x && b.y === box.y ? { ...b, label } : b))
            )
        })
    }

    const addExample = () => {
        if (boxes.length !== 1) {
            alert('Please make sure only one face is visible')
            return
        }

        const box = boxes[0]
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (!ctx) return

        const imgData = ctx.getImageData(box.x, box.y, box.width, box.height)
        const tempCanvas = document.createElement('canvas')
        const tempCtx = tempCanvas.getContext('2d')!
        tempCanvas.width = imgSize
        tempCanvas.height = imgSize
        tempCtx.putImageData(imgData, 0, 0)
        const image = tempCanvas

        classifierRef.current.addData({ image }, { label: inputLabel })
        console.log('Added example: ', inputLabel)
    }

    const trainModel = () => {
        classifierRef.current.normalizeData()
        classifierRef.current.train({ epochs: 50 }, () => {
            console.log('Training complete')
            trainedRef.current = true
        })
    }

    const loadData = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            classifierRef.current.loadData([file], () => console.log('Data loaded'))
        }
    }

    return (
        <div>
            <canvas ref={canvasRef} width={900} height={520} style={{ border: '1px solid black' }} />
            <div style={{ marginTop: '10px' }}>
                <input
                    value={inputLabel}
                    onChange={(e) => setInputLabel(e.target.value)}
                    placeholder="Label"
                />
                <button onClick={addExample}>Capture</button>
                <button onClick={trainModel}>Train</button>
                <input type="file" accept=".json" onChange={loadData} />
                <button onClick={() => classifierRef.current.saveData('model')}>Save Data</button>
            </div>
        </div>
    )
}

export default FaceTrainer