import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import { Col } from "reactstrap";

// img
import abshoreLogo from "../../assets/images/abshore.png";

const CarouselPage = () => {
  return (
    <Col
      md={6}
      className="p-0"
      style={{
        minHeight: "100vh",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          minHeight: "100vh",
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
     
        {/* Content */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            alignItems: "center",
          }}
        >
          {/* Logo at the top */}
          <div style={{ marginTop: 48, marginBottom: 32 }}>
            <img
              src={abshoreLogo}
              alt="Abshore Logo"
              style={{ maxHeight: 120, maxWidth: "80vw", display: "block" }}
            />
          </div>
          {/* Centered carousel/quote */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              maxWidth: 600,
              margin: "0 auto",
            }}
          >
            <div className="text-center w-100">
              <h4 className="mb-3">
                <i className="bx bxs-quote-alt-left text-primary h1 align-middle me-3"></i>
                <span className="text-primary">5k</span>+ Satisfied clients
              </h4>
              <div dir="ltr">
                <Carousel
                  className="owl-carousel owl-theme auth-review-carousel slider_css"
                  id="auth-review-carousel"
                  showThumbs={false}
                >
                  <div>
                    <div className="item">
                      <div className="pb-5 pt-3">
                        <p className="font-size-16 mb-4">
                        &quot;Thanks to the OCR feature, we can now extract
                          data from documents in seconds. This app helps us save
                          valuable time and effort in our daily tasks.&ldquo;
                        </p>
                        <div>
                          <h4 className="font-size-16 text-primary">Meriem T.</h4>
                          <p className="font-size-14 mb-0">Upcar&apos;s Company Owner</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="item">
                      <div className="pb-5 pt-3">
                        <p className="font-size-16 mb-4">
                        &quot;Real-time insights have transformed the way we
                          make decisions. The automation and OCR integration are
                          just what we needed to boost efficiency.&ldquo;
                        </p>
                        <div>
                          <h4 className="font-size-16 text-primary">Karim B.</h4>
                          <p className="font-size-14 mb-0">Operations Manager</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Carousel>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Col>
  );
};

export default CarouselPage;
