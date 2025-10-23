import React, { useRef, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  CameraAlt,
  Close,
  Refresh,
  Check,
} from '@mui/icons-material';
import './CameraCapture.css';
import Webcam from 'react-webcam';

interface CameraCaptureProps {
  onCapture: (imageData: string) => void;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  disabled?: boolean;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({
  onCapture,
  isOpen,
  onClose,
  title = 'Chụp ảnh xác thực',
  disabled = false,
}) => {
  const webcamRef = useRef<Webcam>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: 'user', // Front camera
  };

  const capture = useCallback(() => {
    if (webcamRef.current) {
      setIsCapturing(true);
      try {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
          setCapturedImage(imageSrc);
          setError(null);
        } else {
          setError('Không thể chụp ảnh. Vui lòng thử lại.');
        }
      } catch (err) {
        setError('Lỗi khi chụp ảnh. Vui lòng thử lại.');
      } finally {
        setIsCapturing(false);
      }
    }
  }, [webcamRef]);

  const retake = () => {
    setCapturedImage(null);
    setError(null);
  };

  const confirmCapture = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      handleClose();
    }
  };

  const handleClose = () => {
    setCapturedImage(null);
    setError(null);
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6">{title}</Typography>
        <IconButton onClick={handleClose} disabled={disabled}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          {!capturedImage ? (
            <>
              <Box
                sx={{
                  position: 'relative',
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: '2px solid',
                  borderColor: 'primary.main',
                }}
              >
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={videoConstraints}
                  width={640}
                  height={480}
                />
                {isCapturing && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    }}
                  >
                    <CircularProgress color="primary" />
                  </Box>
                )}
              </Box>

              <Typography variant="body2" color="text.secondary" textAlign="center">
                Đặt khuôn mặt trong khung và nhấn nút chụp ảnh
              </Typography>
            </>
          ) : (
            <>
              <Box
                sx={{
                  position: 'relative',
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: '2px solid',
                  borderColor: 'success.main',
                }}
              >
                <img
                  src={capturedImage}
                  alt="Captured"
                  style={{
                    width: 640,
                    height: 480,
                    objectFit: 'cover',
                  }}
                />
              </Box>

              <Typography variant="body2" color="success.main" textAlign="center">
                Ảnh đã được chụp thành công!
              </Typography>
            </>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={handleClose}
          disabled={disabled}
          color="inherit"
        >
          Hủy
        </Button>

        {!capturedImage ? (
          <Button
            onClick={capture}
            variant="contained"
            startIcon={<CameraAlt />}
            disabled={disabled || isCapturing}
            sx={{
              background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
              '&:hover': {
                background: 'linear-gradient(45deg, #1976D2 30%, #1CB5E0 90%)',
              },
            }}
          >
            {isCapturing ? 'Đang chụp...' : 'Chụp ảnh'}
          </Button>
        ) : (
          <>
            <Button
              onClick={retake}
              variant="outlined"
              startIcon={<Refresh />}
              disabled={disabled}
            >
              Chụp lại
            </Button>
            <Button
              onClick={confirmCapture}
              variant="contained"
              startIcon={<Check />}
              disabled={disabled}
              sx={{
                background: 'linear-gradient(45deg, #4CAF50 30%, #45a049 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #45a049 30%, #3d8b40 90%)',
                },
              }}
            >
              Xác nhận
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default CameraCapture;
